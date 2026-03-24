# 启动脚本 - 手动启动后端和前端
cd /root/.openclaw/workspace/personal-dashboard/backend && node server.js &
sleep 1
cd /root/.openclaw/workspace/personal-dashboard/frontend && node ./dist/server/entry.mjs &
echo "Dashboard started!"
echo "Backend: http://localhost:3001"
echo "Frontend: http://localhost:4321"
