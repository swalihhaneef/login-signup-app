'use client'
import React, { useEffect, useState } from 'react'
import './style.css'
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Button } from '@mui/material';
import { useRouter } from 'next/navigation';

const Sidebar = () => {
    const [anchorEl, setAnchorEl] = useState(null);
    const router = useRouter()
    const open = Boolean(anchorEl);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    useEffect(() => {
        let accessToken = localStorage.getItem('accessToken')
        if (!accessToken) {
            router.push('/login')
        }
    })

    const handleLogout = async () => {
        try {
            const res = await fetch("http://localhost:4000/api/auth/logout", {
                method: "POST",
                credentials: "include", // Needed to send the refreshToken cookie
            });

            if (res.ok) {
                // Optional: clear localStorage or other client state
                localStorage.removeItem("accessToken");
                sessionStorage.clear();

                // Redirect to login
                window.location.href = "/login";
            } else {
                console.error("Logout failed");
            }
        } catch (error) {
            console.error("Error logging out:", error);
        }
    };

    return (
        <div className='sidebar'>
            <div className='mt-8 px-6'>
                <div className='mb-8'>
                    <img src="new-logo.png" alt="" />
                </div>
                <div className='mt-8'>
                    <span className=''>MENU</span>
                    <ul>
                        <li className='active'>
                            <p>Dashboard</p>
                        </li>
                        <li>
                            <p>Service Management</p>
                        </li>
                        <li>
                            <p>Client Engagement</p>
                        </li>
                        <li>
                            <p>Payments & Earnings</p>
                        </li>
                        <li>
                            <p>Reviews & Ratings</p>
                        </li>
                        <li>
                            <p>Account Settings</p>
                        </li>
                    </ul>
                </div>
                <div className='profile'>
                    <div>

                    </div>
                    <Button
                        id="basic-button"
                        aria-controls={open ? 'basic-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                        onClick={handleClick}
                        className='flex gap-2'
                    >
                        <div>
                            <img src="profile.png" alt="" />
                        </div>
                        <div>
                            <p className='font-semibold text-sm leading-[100%] tracking-[0px] align-middle text-black'>Dr. Arjun Mehta</p>
                            <p className='font-normal text-xs leading-[100%] tracking-[0px] align-middle text-[#404040] mt-1'>k.p.allen@aol.com</p>
                        </div>
                        <img src="up-arrow.png" alt="" />
                    </Button>
                    <Menu
                        id="basic-menu"
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleClose}
                        slotProps={{
                            list: {
                                'aria-labelledby': 'basic-button',
                            },
                        }}
                    >
                        <MenuItem onClick={handleLogout}>Logout</MenuItem>
                    </Menu>
                </div>
            </div>
        </div>
    )
}

export default Sidebar