// Deliberately vulnerable Go handlers — SAST scan target. Do not deploy.
package main

import (
	"crypto/tls"
	"fmt"
	"math/rand"
	"net/http"
	"os/exec"
)

// Hardcoded secret.
const sessionSigningKey = "hardcoded-signing-key-2f8e1a"

// Command injection: user input passed to a shell.
func runHandler(w http.ResponseWriter, r *http.Request) {
	host := r.URL.Query().Get("host")
	out, _ := exec.Command("sh", "-c", "ping -c 1 "+host).CombinedOutput()
	w.Write(out)
}

// Weak randomness used for a security token.
func tokenHandler(w http.ResponseWriter, r *http.Request) {
	token := fmt.Sprintf("%d", rand.Int63())
	w.Write([]byte(token))
}

// Disabled TLS certificate verification.
func fetchHandler(w http.ResponseWriter, r *http.Request) {
	tr := &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}
	client := &http.Client{Transport: tr}
	resp, err := client.Get(r.URL.Query().Get("url"))
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}
	defer resp.Body.Close()
	fmt.Fprintf(w, "status=%d key=%s", resp.StatusCode, sessionSigningKey)
}

func main() {
	http.HandleFunc("/run", runHandler)
	http.HandleFunc("/token", tokenHandler)
	http.HandleFunc("/fetch", fetchHandler)
	http.ListenAndServe(":8080", nil)
}
