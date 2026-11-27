FROM nginxinc/nginx-unprivileged:1.28.1-alpine-slim
COPY public/ /usr/share/nginx/html/
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_FILTER=^(BACKEND_HOST|PORT)$
ENV PORT=8080
EXPOSE 8080
