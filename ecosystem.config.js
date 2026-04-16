module.exports = {
  apps: [
    {
      name: "w2v-backend",
      cwd: "/home/u615253054/domains/way2vidyalaya.in/backend",
      script: "src/server.js",
      env: {
        NODE_ENV: "production",
        PORT: 5005,
      },
      log_date_format: "YYYY-MM-DD HH:mm Z"
    },
    {
      name: "w2v-frontend",
      cwd: "/home/u615253054/domains/way2vidyalaya.in/frontend",
      script: "server.js",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1"
      },
      log_date_format: "YYYY-MM-DD HH:mm Z"
    }
  ]
}
