import { request, response } from "express";
import prisma from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req = request , res = response) => {
  try {
      const { name, password} = req.body;

    if (!name && !password) {
        return res.status(400).json({
            message : "input tidak boleh kosong"
        })
    }

    const existingUser = await prisma.user.findUnique({
        where : {name}
    })

     if (existingUser) {
        return res.status(400).json({
            message : "Username sudah tersedia"
        })
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const result = await prisma.user.create({
        data : {
            name,
            hashPassword
        }
    })

   return res.status(200).json({
        message : "Registrasi berhasil", result
    })

  } catch (error) {
    return res.status(500).json({
        message : "Registrasi gagal", error
    })
  }
};

export const login = async (req = request, res = response) => {
    try {
        const {name, password} = req.body;

        if (!name || !password) {
            return res.status(400).json({
                success: false,
                message: "Nama dan password harus diisi!"
            });
        }

        const existingUser = await prisma.user.findFirst({
            where : {name}
        });

        if (!existingUser) {
            return res.status(400).json({
                message : "account not found"
            })
        };

        const token = jwt.sign({
            id : existingUser.id,
            name : existingUser.name
        }, process.env.JWT_SECRET,
            {expiresIn : "24h"}
        );

        return res.status(200).json({
            message : "login success", token
        });
        
    } catch (error) {
        return res.status(500).json({
            message : "internal server error", error : error.message
        });
    }
};

export const getDashboard = async (req = request, res = response) => {
    try {
        const userId = req.user.id;

        const user = await prisma.user.findUnique({
            where : {id : userId},
            select : {id : true, name : true}
        });

        if (!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
         res.status(200).json({
                success: true,
                message: "Welcome in dashboard!",
                data : {
                    user,
                    info : "This is protection data. Only user can access by token"
                }
            })
        
    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({
            success : false,
            message : "Server error"
        });

    }
};

export const allAccount = async (req = request, res = response) => {
    try {
        const result = await prisma.user.findMany();
        return res.status(200).json({
            message: "Get data success", result
        })
        
    } catch (error) {
        return res.status(500).json({
            message: "server internal error",
            error: error.message
        })
    }
};