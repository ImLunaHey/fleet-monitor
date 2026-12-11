package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestPeerRequiresLiveCardSections(t *testing.T) {
	data := M{"timestamp": float64(time.Now().Unix()), "cpu": M{}, "memory": M{}, "disk": M{}, "network": M{}}
	if !validPeer(data) {
		t.Fatal("valid peer rejected")
	}
	for key, value := range data {
		data[key] = nil
		if validPeer(data) {
			t.Errorf("accepted missing %s", key)
		}
		data[key] = value
	}
	data["timestamp"] = float64(time.Now().Unix() - 60)
	if validPeer(data) {
		t.Fatal("accepted stale peer")
	}
}

func TestServiceChecksPublishIndependently(t *testing.T) {
	blocked := make(chan struct{})
	started := make(chan struct{})
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/slow" {
			close(started)
			<-blocked
			w.WriteHeader(503)
		}
	}))
	defer server.Close()
	defer close(blocked)
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	results := make(chan string, 2)
	publish := func(name string, ok bool) {
		if ok {
			results <- name
		}
	}
	go pollService(ctx, "slow", server.URL+"/slow", publish)
	select {
	case <-started:
	case <-time.After(2 * time.Second):
		t.Fatal("slow check never started")
	}
	go pollService(ctx, "fast", server.URL, publish)
	select {
	case name := <-results:
		if name != "fast" {
			t.Fatal(name)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("fast check blocked")
	}
}

type lockCheckingWriter struct {
	*httptest.ResponseRecorder
	t *testing.T
}

func (w lockCheckingWriter) Write(p []byte) (int, error) {
	if !mu.TryLock() {
		w.t.Fatal("response write holds telemetry lock")
	}
	mu.Unlock()
	return w.ResponseRecorder.Write(p)
}
func TestWritesDoNotBlockCollection(t *testing.T) {
	handler := dashboardHandler([]byte("page"), M{})
	for _, path := range []string{"/", "/api/metrics", "/api/fleet", "/api/network", "/api/config"} {
		w := lockCheckingWriter{httptest.NewRecorder(), t}
		handler.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		if w.Code != 200 || w.Body.Len() == 0 {
			t.Errorf("missing response for %s", path)
		}
	}
}
