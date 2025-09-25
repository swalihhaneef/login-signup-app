import React from 'react'
import toast, { Toaster } from 'react-hot-toast';

const Wrapper = ({ children }) => {
    return (
        <>
            <Toaster />
            {children}
        </>
    )
}

export default Wrapper