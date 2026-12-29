# Backend (Node + Express + MongoDB)
1. Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) for menu image uploads.
2. Create a signed Cloudinary upload preset named `Food`; the upload route applies it to menu images.
3. Admin API routes do not require authentication. Run the backend only on a trusted network or restrict access at the network layer.
4. `npm install`
5. `npm run dev`  -> API runs at http://localhost:5000/api
