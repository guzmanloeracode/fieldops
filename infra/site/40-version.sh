#!/bin/sh
# Writes /version.json at start: the site's version from the build and the commit from SITE_COMMIT (release.sh
# waits for the new commit before it calls a release live).
set -eu
printf '{"version":"%s","commit":"%s"}\n' "${SITE_VERSION:-dev}" "${SITE_COMMIT:-local}" > /usr/share/nginx/html/version.json
