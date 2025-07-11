import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { NavLink, Outlet, useNavigate } from "react-router";
import useAuth from "../../hooks/useAuth";
import Swal from "sweetalert2";

const LoginForm = () => {
  const navigate = useNavigate();
  const { createUser, googleSignIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm();
  const onSubmit = (data) => {
    console.log(data);
    createUser(data.email, data.password)
      .then(() => {
        setLoading(false);
        Swal.fire({
          icon: "success",
          title: "Login Successful",
          showConfirmButton: false,
          timer: 1500,
        });
        navigate(location?.state || "/availablecamp");
      })
      .catch((error) => {
        setLoading(false);
        if (error.code === "auth/user-not-found") {
          Swal.fire({
            icon: "error",
            title: "Email not found",
            text: "No account exists with this email.",
          });
        } else if (error.code === "auth/wrong-password") {
          Swal.fire({
            icon: "error",
            title: "Incorrect Password",
            text: "Please enter the correct password.",
          });
        } else {
          Swal.fire({
            icon: "error",
            title: "Login Failed",
            text: error.message,
          });
        }
      });
  };

  const handleGoogleSignIn = () => {
    googleSignIn()
      .then(() => {
        Swal.fire({
          icon: "success",
          title: "Login Successful",
          showConfirmButton: false,
          timer: 1500,
        });
        navigate(location?.state || "/availablecamp");
      })
      .catch((error) => {
        Swal.fire({
          icon: "error",
          title: "Google Login Failed",
          text: error.message,
        });
      });
  };
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} action="">
        <fieldset className="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
          <legend className="text-3xl font-bold ">Login</legend>

          <label className="label">Email</label>
          <input
            type="email"
            {...register("email", { required: true })}
            className="input"
            placeholder="Email"
          />

          <label className="label">Password</label>
          <input
            type="password"
            {...register("password", { required: true, minLength: 6 })}
            className="input"
            placeholder="Password"
          />
          {errors.password?.type === "required" && (
            <p className="text-red-500">email is required</p>
          )}
          {errors.password?.type === "minLength" && (
            <p className="text-red-500">
              minimum password length 6 character or longer
            </p>
          )}
          <button className="btn btn-neutral mt-4" disabled={loading}>
            {loading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Login"
            )}
          </button>
          <p className="text-">
            If you are not registered, please{" "}
            <NavLink to="/register">
              <span className="text-blue-400 border-b">Register Now!</span>
            </NavLink>
          </p>
        </fieldset>
      </form>

      <button onClick={handleGoogleSignIn} className="btn mt-3 w-full bg-white text-black border-[#e5e5e5]">
        <svg
          aria-label="Google logo"
          width="16"
          height="16"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
        >
          <g>
            <path d="m0 0H512V512H0" fill="#fff"></path>
            <path
              fill="#34a853"
              d="M153 292c30 82 118 95 171 60h62v48A192 192 0 0190 341"
            ></path>
            <path
              fill="#4285f4"
              d="m386 400a140 175 0 0053-179H260v74h102q-7 37-38 57"
            ></path>
            <path
              fill="#fbbc02"
              d="m90 341a208 200 0 010-171l63 49q-12 37 0 73"
            ></path>
            <path
              fill="#ea4335"
              d="m153 219c22-69 116-109 179-50l55-54c-78-75-230-72-297 55"
            ></path>
          </g>
        </svg>
        Login with Google
      </button>
    </>
  );
};

export default LoginForm;
