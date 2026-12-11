FROM node:24-slim
RUN corepack enable
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile && pnpm exec eve build
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "export WORKFLOW_POSTGRES_DEPLOYMENT_ID=\"flight-$(echo \"${SOURCE_COMMIT:-dev}\" | cut -c1-12)\" && echo \"build version: $WORKFLOW_POSTGRES_DEPLOYMENT_ID\" && pnpm exec bootstrap && pnpm exec eve start --host 0.0.0.0"]