"use client";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { icon1, icon2, icon3, icon4 } from "@/helper/icons";
import toast from "react-hot-toast";

const Register = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({});
    const fileInputRef = useRef(null);
    const panRef = useRef(null)
    const logoRef = useRef(null)
    const complianceDoc1Ref = useRef(null)
    const complianceDoc2Ref = useRef(null)
    const medicalProofRef = useRef(null)
    const clinicImagesRef = useRef(null)
    const categories = [
        { icon: icon1, name: "Healthcare" },
        { icon: icon2, name: "Tax Experts" },
        { icon: icon3, name: "Legal Expert" },
        { icon: icon4, name: "Infrastructure" },
    ];

    // Initialize react-hook-form for each step
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm();

    // Load saved data from localStorage
    useEffect(() => {
        const savedData = localStorage.getItem("registerForm");
        const savedStep = localStorage.getItem("registerStep");
        if (savedData) {
            setFormData(JSON.parse(savedData));
            reset(JSON.parse(savedData)); // prefill
        }
        if (savedStep) {
            setCurrentStep(Number(savedStep));
        }
    }, [reset]);

    // Save progress to localStorage
    useEffect(() => {
        localStorage.setItem("registerForm", JSON.stringify(formData));
        localStorage.setItem("registerStep", currentStep);
    }, [formData, currentStep]);

    // On step submit
    const handleStepSubmit = async (data) => {
        const updated = { ...formData, ...data };
        setFormData(updated);
        if (currentStep < 4) {
            setCurrentStep((s) => s + 1);
            reset(updated);
        } else {
            let regBody = {
                email: data['email'],
                password: data['password']
            }
            // final submit
            const res = await fetch("http://localhost:4000/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(regBody),
            });

            const result = await res.json();
            if (!res.ok) {
                let message = result.message ? result.message : "Registration failed"
                return toast.error(message)
            }
            let formSubmit = await handleFormSubmit(data)
            if (!formSubmit) {
                return toast.error("Registration failed")
            }
            toast.success("Registered successful!");
            // redirect user to dashboard
            window.location.href = "/login";
            localStorage.removeItem("registerForm");
            localStorage.removeItem("registerStep");
        }
    };

    const handleFormSubmit = async (data) => {
        const formData = new FormData();

        for (const key in data) {
            if (data[key] instanceof FileList) {
                for (let i = 0; i < data[key].length; i++) {
                    formData.append(key, data[key][i]);
                }
            } else if (data[key] instanceof File) {
                formData.append(key, data[key]);
            } else {
                formData.append(key, data[key]);
            }
        }

        const res = await fetch("http://localhost:4000/api/form/submit", {
            method: "POST",
            body: formData,
        });

        const result = await res.json();
        return res.ok;
    };


    const handleClick = (type) => {
        const refMap = {
            panFile: panRef,
            logoFile: logoRef,
            complianceDoc1: complianceDoc1Ref,
            complianceDoc2: complianceDoc2Ref,
            medicalProof: medicalProofRef,
            clinicImages: clinicImagesRef
        };

        const targetRef = refMap[type];

        if (targetRef?.current) {
            targetRef.current.click();
        } else {
            console.warn(`Invalid or undefined file input ref for type: ${type}`);
        }
    };

    const handleChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            console.log("Selected file:", file.name);
        }
    };

    return (
        <div className="login-layout">
            <div className="w-1/2">
                <img src="medical-mockup1.png" alt="" className="mockupImg" />
            </div>
            <div className="w-1/2 flex items-center justify-center">
                <div className="login-form">
                    {/* ---------- STEP 1 ---------- */}
                    {currentStep === 1 && (
                        <form onSubmit={handleSubmit(handleStepSubmit)} className="form">
                            <h1 className="max-w-9/12">Register Your Business on ProZSphere</h1>
                            <p>
                                Create a verified business profile and expand your professional
                                reach across Finance, Legal, Healthcare, or Infrastructure sectors..
                            </p>
                            {categories.map((item, idx) => (
                                <div key={idx} className="categories">
                                    <div>{item.icon}</div>
                                    <h3>{item.name}</h3>
                                </div>
                            ))}
                            <button type="submit" className="submit">
                                Continue
                            </button>
                            <div className="progress">
                                <div className="active"></div>
                                <div></div>
                                <div></div>
                                <div></div>
                            </div>
                        </form>
                    )}

                    {/* ---------- STEP 2 ---------- */}
                    {currentStep === 2 && (
                        <form onSubmit={handleSubmit(handleStepSubmit)} className="form">
                            <h1 className="max-w-9/12">Start with Your Business Identity</h1>
                            <p>
                                Tell us about your business so we can create your professional
                                profile.
                            </p>
                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    className="w-[200px]"
                                    placeholder="Business Name"
                                    {...register("businessName")}
                                />
                                <select className="w-[200px]" {...register("category")}>
                                    <option value="">Select</option>
                                    {categories.map((c) => (
                                        <option key={c.name} value={c.name}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <input
                                type="text"
                                className={`w-full ${errors.contactName ? 'error-input' : ''}`}
                                placeholder="Contact Person Name"
                                {...register("contactName", {
                                    required: "Name is required"
                                })}
                            />
                            {errors.contactName && <p className="error-message">{errors.contactName.message}</p>}
                            <input
                                type="text"
                                className={`w-full ${errors.email ? 'error-input' : ''}`}
                                placeholder="Email"
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Invalid email format"
                                    }
                                })}
                            />
                            {errors.email && <p className="error-message">{errors.email.message}</p>}

                            <input
                                type="text"
                                className="w-full"
                                placeholder="Phone Number"
                                {...register("phone")}
                            />
                            <input
                                type="text"
                                className="w-full"
                                placeholder="Business Address"
                                {...register("address")}
                            />
                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    className="w-[200px]"
                                    placeholder="GSTIN"
                                    {...register("gstin")}
                                />
                                <input
                                    type="text"
                                    className="w-[200px]"
                                    placeholder="PAN Card Number"
                                    {...register("pan")}
                                />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-4 w-[200px]">
                                    <input type="file" ref={panRef} onChange={handleChange} {...register("panFile")} className="hidden" />
                                    <button type="button" onClick={() => handleClick('panFile')} className="upload-btn" > Upload PAN Card </button>
                                </div>
                                <div className="flex items-center gap-4 w-[200px]">
                                    <input type="file" ref={logoRef} onChange={handleChange} {...register("logoFile")} className="hidden" />
                                    <button type="button" onClick={() => handleClick('logoFile')} className="upload-btn" > Upload Business Logo </button>
                                </div>
                            </div>
                            <input
                                type="text"
                                className="w-full"
                                placeholder="Website / LinkedIn (if any)"
                                {...register("website")}
                            />
                            <select className="w-full" {...register("sector")}>
                                <option value="">Select</option>
                                <option value="finance">Finance</option>
                                <option value="legal">Legal</option>
                                <option value="healthcare">Healthcare</option>
                                <option value="infrastructure">Infrastructure</option>
                            </select>
                            <button type="submit" className="submit">
                                Continue
                            </button>
                            <div className="progress">
                                <div className="active"></div>
                                <div className="active"></div>
                                <div></div>
                                <div></div>
                            </div>
                        </form>
                    )}

                    {/* ---------- STEP 3 ---------- */}
                    {currentStep === 3 && (
                        <form onSubmit={handleSubmit(handleStepSubmit)} className="form">
                            <h1 className="max-w-9/12">Secure Your Payments & Compliance</h1>
                            <p>
                                Provide your bank details and upload compliance documents for
                                verification.
                            </p>
                            <input
                                type="text"
                                className="w-full"
                                placeholder="Bank Account Details"
                                {...register("bankDetails")}
                            />
                            <div className="flex items-center gap-4 w-[430px]">
                                <input type="file" ref={complianceDoc1Ref} onChange={handleChange} {...register("complianceDoc1")} className="hidden" />
                                <button type="button" onClick={() => handleClick('complianceDoc1')} className="upload-btn" style={{ width: "100%" }} > Upload Cancelled Cheque </button>
                            </div>
                            <div className="flex items-center gap-4 w-[430px]">
                                <input type="file" ref={complianceDoc2Ref} onChange={handleChange} {...register("complianceDoc2")} className="hidden" />
                                <button type="button" onClick={() => handleClick('complianceDoc2')} className="upload-btn" style={{ width: "100%" }}> Upload Professional Photo </button>
                            </div>
                            <label className="flex gap-3 items-center w-[430px]">
                                <input type="checkbox" {...register("terms")} />
                                <p style={{ maxWidth: "none" }}>I agree to the Terms & Conditions and Privacy Policy</p>
                            </label>
                            <button type="submit" className="submit">
                                Continue
                            </button>
                            <div className="progress">
                                <div className="active"></div>
                                <div className="active"></div>
                                <div className="active"></div>
                                <div></div>
                            </div>
                        </form>
                    )}

                    {/* ---------- STEP 4 ---------- */}
                    {currentStep === 4 && (
                        <form onSubmit={handleSubmit(handleStepSubmit)} className="form">
                            <h1 className="max-w-9/12">Healthcare Expert Verification</h1>
                            <p>
                                Add your medical credentials to get verified as a trusted
                                healthcare provider.
                            </p>
                            <input
                                type="text"
                                className="w-full"
                                placeholder="Medical Registration Number"
                                {...register("medicalReg")}
                            />
                            <div className="flex items-center gap-4 w-[430px]">
                                <input type="file" ref={medicalProofRef} onChange={handleChange} {...register("medicalProof")} className="hidden" />
                                <button type="button" onClick={() => handleClick('medicalProof')} className="upload-btn" style={{ width: "100%" }} > Upload Medical Registration Proof</button>
                            </div>
                            <select className="w-full" {...register("specialization")}>
                                <option value="">Select</option>
                                <option value="doctor">Doctor</option>
                                <option value="nurse">Nurse</option>
                                <option value="clinic">Clinic</option>
                            </select>
                            <input
                                type="text"
                                className="w-full"
                                placeholder="Clinic/Hospital Affiliation"
                                {...register("clinic")}
                            />
                            <div className="flex items-center gap-4 w-[430px]">
                                <input type="file" ref={clinicImagesRef} onChange={handleChange} {...register("clinicImages")} className="hidden" />
                                <button type="button" onClick={() => handleClick('clinicImages')} className="upload-btn" style={{ width: "100%" }} > Upload Medical Registration Proof</button>
                            </div>
                            <select className="w-full" {...register("experience")}>
                                <option value="">Select</option>
                                <option value="1-3">1-3 Years</option>
                                <option value="3-5">3-5 Years</option>
                                <option value="5+">5+ Years</option>
                            </select>
                            <input
                                type="text"
                                className={`w-full ${errors.password ? 'error-input' : ''}`}
                                placeholder="Password"
                                {...register("password", {
                                    required: "Password is required",
                                })}
                            />
                            {errors.password && <p className="error-message">{errors.password.message}</p>}
                            <button type="submit" className="submit">
                                Submit
                            </button>
                            <div className="progress">
                                <div className="active"></div>
                                <div className="active"></div>
                                <div className="active"></div>
                                <div className="active"></div>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Register;
