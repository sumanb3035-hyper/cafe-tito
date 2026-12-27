# Tito Cafe (backend: Phases 1–5)

Needs Node.js 20+ and MongoDB Community Server running locally (Compass is only the viewer).

    cd server
    npm install
    cp .env.example .env    # set JWT_SECRET and ADMIN_PASSWORD
    npm run seed            # menu items + admin account
    npm run dev             # http://localhost:5000/api/menu

In Compass, connect to mongodb://127.0.0.1:27017 and open the tito_cafe database.

The React client (Phases 6–11) is not built yet.
