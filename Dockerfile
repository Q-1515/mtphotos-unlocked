ARG BASE_IMAGE=mtphotos/mt-photos:1.59.1
FROM ${BASE_IMAGE}

COPY license-patch.js /usr/src/app/license-patch.js
COPY launcher.js /usr/src/app/launcher.js
