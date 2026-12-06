#!/bin/bash

echo "Building tweeter-shared"

set -e # Will exit immediately if a command exits with an error

cd tweeter-shared
npm run build
cd ..

echo "Building tweeter-client"
cd tweeter-client
npm run build
cd ..

echo "Succesfully completed build."