# ElmoorX realtime notification engine (WebSocket hub)
# Build context: notif-engine  (Render rootDir: notif-engine)
FROM rust:1-slim AS builder
WORKDIR /build
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release && rm -rf src
COPY src ./src
RUN touch src/main.rs && cargo build --release

FROM debian:bookworm-slim AS runner
WORKDIR /app
RUN apt-get update && apt-get install -y ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=builder /build/target/release/elmoorx-notif-engine /app/elmoorx-notif-engine
ENV PORT=4001
EXPOSE 4001
CMD ["/app/elmoorx-notif-engine"]
