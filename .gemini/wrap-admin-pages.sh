#!/bin/bash

# This script will be used to verify which admin pages need DashboardLayout
echo "Checking admin pages for DashboardLayout..."

for file in src/pages/admin/*.tsx; do
    if grep -q "DashboardLayout" "$file"; then
        echo "✅ $file - Has DashboardLayout"
    else
        echo "❌ $file - Missing DashboardLayout"
    fi
done
