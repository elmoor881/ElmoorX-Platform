# ElmoorX Rust API backend
# Build context: backend  (Render rootDir: backend)
FROM rust:1-slim AS builder
WORKDIR /build
# gcc needed to compile bundled sqlite3 C sources (libsqlite3-sys)
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev && rm -rf /var/lib/apt/lists/*
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release && rm -rf src
COPY src ./src
RUN touch src/main.rs && cargo build --release

FROM debian:bookworm-slim AS runner
WORKDIR /app
RUN apt-get update && apt-get install -y ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=builder /build/target/release/elmoorx-backend /app/elmoorx-backend
ENV PORT=4000
EXPOSE 4000
CMD ["/app/elmoorx-backend"]
