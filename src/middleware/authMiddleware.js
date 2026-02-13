import jwt from "jsonwebtoken";



export const verifyToken = async (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if(!token) {
        return res.status(400).json({
            message: "Akses dtolak, token hilang"
        });
    }

    try {

        const decoded = await jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();
        
    } catch (error) {
         return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
