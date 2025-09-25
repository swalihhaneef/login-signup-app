"use client";
import React from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Login failed");

      // Save tokens in localStorage
      localStorage.setItem("accessToken", result.accessToken);
      localStorage.setItem("refreshToken", result.refreshToken);

      toast.success("Login successful!");
      // redirect user to dashboard
      window.location.href = "/dashboard";
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="login-layout">
      <div className="w-1/2">
        <img src="medical-mockup1.png" alt="" className="mockupImg" />
      </div>
      <div className="w-1/2 flex items-center justify-center">
        <div className="login-form">
          <form className="form" onSubmit={handleSubmit(onSubmit)}>
            <h1>Welcome to ProZSphere</h1>
            <p>
              Create your account and take the first step towards seamless event
              management.
            </p>

            {/* Email */}
            <input
              className="w-full"
              type="email"
              placeholder="Email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email format",
                },
              })}
            />
            {errors.email && (
              <p className="error-text">{errors.email.message}</p>
            )}

            {/* Password */}
            <input
              className="w-full"
              type="password"
              placeholder="Password"
              {...register("password", { required: "Password is required" })}
            />
            {errors.password && (
              <p className="error-text">{errors.password.message}</p>
            )}

            <div className="w-[430px] flex justify-end">
              <button type="button">Forgot Password?</button>
            </div>

            <button
              className="submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Submit"}
            </button>

            <p className="create">
              Not registered ? <a href="/register">Create an account</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
