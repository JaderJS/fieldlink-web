module.exports = {
    apps: [{
        name: "field-link-web",
        script: "node_modules/next/dist/bin/next",
        args: "start",
        instances: "max",
        exec_mode: "cluster",
        autorestart: true,
        watch: false,
        max_memory_restart: "1G",
        cwd: "~/projetos/fieldlink-web",
        watch: true,
        env: {
            NODE_ENV: "production",
        }
    }]
};