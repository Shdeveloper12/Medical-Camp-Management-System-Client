import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { NavLink, useLocation, useNavigate } from "react-router";
import useAuth from "../../hooks/useAuth";
import Swal from "sweetalert2";
import { Helmet } from "react-helmet";

const LoginForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, googleSignIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm();

  const onSubmit = (data) => {
    setLoading(true);
    signIn(data.email, data.password)
      .then(() => {
        setLoading(false);
        Swal.fire({
          icon: "success",
          title: "Login Successful",
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/availablecamp");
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
        navigate("/availablecamp");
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
      <Helmet>
        <title className='font-open-sans'>MCMS | Login</title>
      </Helmet>
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset className="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
          <legend className="text-3xl font-bold">Login</legend>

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
            <p className="text-red-500">Password is required</p>
          )}
          {errors.password?.type === "minLength" && (
            <p className="text-red-500">
              Password must be at least 6 characters
            </p>
          )}
          <button className="btn btn-neutral mt-4" disabled={loading}>
            {loading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Login"
            )}
          </button>

          <p className="mt-2">
            If you are not registered, please{" "}
            <NavLink to="/register">
              <span className="text-blue-400 border-b">Register Now!</span>
            </NavLink>
          </p>
        </fieldset>
      </form>

      <button
        onClick={handleGoogleSignIn}
        className="btn mt-3 w-full bg-white text-black border-[#e5e5e5]"
      >
        {/* Google SVG here */}
        Login with Google
      </button>
    </>
  );
};

export default LoginForm;
