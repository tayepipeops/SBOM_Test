module github.com/tayepipeops/sbom-test

go 1.21

// Pinned to known-vulnerable module versions for SCA testing.
require (
	github.com/dgrijalva/jwt-go v3.2.0+incompatible
	github.com/gin-gonic/gin v1.6.0
	gopkg.in/yaml.v2 v2.2.2
)
