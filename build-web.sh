#!/bin/bash

set -e

echo "Building tweeter-web"
cd tweeter-web
npm run build

echo "Succesfully completed build."