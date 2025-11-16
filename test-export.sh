#!/bin/bash

echo "🧪 Testing Export with Animation Effects"
echo "=========================================="
echo ""

# Check if API is running
if ! lsof -i :3000 > /dev/null 2>&1; then
    echo "❌ API server not running on port 3000"
    echo "   Please start with: cd apps/api && pnpm dev"
    exit 1
fi

echo "✅ API server is running"
echo ""

# Check FFmpeg installation
if ! command -v ffmpeg &> /dev/null; then
    echo "❌ FFmpeg not installed"
    echo "   Please install: brew install ffmpeg"
    exit 1
fi

echo "✅ FFmpeg is installed: $(ffmpeg -version | head -n1)"
echo ""

# Check exports directory
if [ ! -d "exports" ]; then
    echo "📁 Creating exports directory..."
    mkdir -p exports
fi

echo "✅ Export directory ready"
echo ""

echo "📝 Test Instructions:"
echo "1. Open http://localhost:3001 in your browser"
echo "2. Create or open a project"
echo "3. Add a shape or text layer"
echo "4. Select the layer and go to Animations tab"
echo "5. Add an animation effect (e.g., Fade In/Out)"
echo "6. Configure the effect (duration, easing, etc.)"
echo "7. Click Export button"
echo "8. Monitor this terminal for export progress"
echo ""
echo "🔍 Watching API logs for export activity..."
echo "   Press Ctrl+C to stop"
echo ""

# Watch for export-related logs (this assumes pnpm dev is running in another terminal)
tail -f apps/api/dist/logs/*.log 2>/dev/null || echo "Note: Enable file logging in API to see detailed logs"
