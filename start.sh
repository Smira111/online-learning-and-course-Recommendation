#!/bin/bash

echo ""
echo " ========================================"
echo "   LearnPath - Learning Platform"
echo " ========================================"
echo ""

# ── Backend ──────────────────────────────────
echo "[1/3] Setting up Python backend..."
cd backend

if [ ! -d "venv" ]; then
    echo "    Creating virtual environment..."
    python3 -m venv venv
fi

echo "    Activating virtual environment..."
source venv/bin/activate

echo "    Installing dependencies..."
pip install -r requirements.txt -q

echo "    Starting Flask server on port 5000..."
python app.py &
BACKEND_PID=$!

cd ..

# ── Frontend ─────────────────────────────────
echo ""
echo "[2/3] Setting up React frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
    echo "    Installing npm packages (first run only)..."
    npm install
fi

echo "    Starting Vite dev server on port 5173..."
npm run dev &
FRONTEND_PID=$!

cd ..

# ── Done ─────────────────────────────────────
echo ""
echo " ========================================"
echo "   Both servers are running!"
echo " ----------------------------------------"
echo "   Frontend : http://localhost:5173"
echo "   Backend  : http://localhost:5000"
echo "   API Test : http://localhost:5000/api/health"
echo " ----------------------------------------"
echo "   Demo Login:"
echo "     Email   : priya@demo.com"
echo "     Password: demo123"
echo " ========================================"
echo ""
echo "  Press Ctrl+C to stop both servers."
echo ""

# Keep running and handle Ctrl+C
trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM
wait
