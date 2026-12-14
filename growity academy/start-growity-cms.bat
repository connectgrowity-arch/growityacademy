@echo off
title Growity Academy WordPress-Style CMS & CRM Server
cd /d "%~dp0"
echo Starting Growity Academy CMS on http://localhost:3000 ...
echo WP-Admin Dashboard: http://localhost:3000/wp-admin
start "" http://localhost:3000
node server.js
pause
