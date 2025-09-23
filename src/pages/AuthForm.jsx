import React from "react";
import { useForm } from "react-hook-form";
import bgImg from "../assets/music-bg.jpg"; // chọn background vibe music
import "./AuthForm.css";

export default function AuthForm() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => console.log(data);

  return (
    <section className="auth-section">
      <div className="register">
        <div className="col-1">
          <h2>Sign In</h2>
          <span>register and feel the vibe</span>

          <form id="form" onSubmit={handleSubmit(onSubmit)}>
            <input type="text" {...register("username")} placeholder="username" />
            <input type="password" {...register("password")} placeholder="password" />
            <input type="password" {...register("confirmpwd")} placeholder="confirm password" />
            <input
              type="text"
              {...register("mobile", { required: true, maxLength: 10 })}
              placeholder="mobile number"
            />
            {errors.mobile?.type === "required" && <span className="error">Mobile is required</span>}
            {errors.mobile?.type === "maxLength" && <span className="error">Max Length Exceed</span>}
            <button className="btn">Sign In</button>
          </form>
        </div>
        <div className="col-2">
          <img src={bgImg} alt="Music Vibe Background" />
        </div>
      </div>
    </section>
  );
}

