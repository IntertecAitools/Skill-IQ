# Postgres 17 + PostGIS 3.5 (base image) + pgvector (from the PGDG apt repo the base image already trusts).
# Why this way round: postgis/postgis ships a tuned PostGIS build, and pgvector is a
# single small apt package. An init script can't apt-get (it runs as `postgres`), so
# the package is baked in at build time.
FROM postgis/postgis:17-3.5

RUN apt-get update \
 && apt-get install -y --no-install-recommends postgresql-17-pgvector \
 && rm -rf /var/lib/apt/lists/*
