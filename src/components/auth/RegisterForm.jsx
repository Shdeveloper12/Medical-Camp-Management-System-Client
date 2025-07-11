import React from "react";
import { useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import Swal from "sweetalert2";
import { Navigate, useNavigate } from "react-router";

const RegisterForm = () => {
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const { createUser, googleSignIn } = useAuth();
  const imgbbApiKey = import.meta.env.VITE_IMGBB_API_KEY;

  const onSubmit = async (data) => {
    const imageFile = data.file[0];
    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${imgbbApiKey}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const imgData = await res.json();

      if (imgData.success) {
        const imageUrl = imgData.data.url;
        console.log("Uploaded image URL:", imageUrl);


          const result = await createUser(data.email, data.password);
        const user = result.user;

        // Optional: save name and image to user profile
        await user.updateProfile({
          displayName: data.name,
          photoURL: imageUrl,
        });

       

        Swal.fire({
          icon: "success",
          title: "Registration Successful",
        });
      } else {
        throw new Error("Image upload failed");
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    }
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
        navigate(location?.state || "/");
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
          <legend className=" text-3xl font-bold">Create An Account</legend>

          <label className="label">Name</label>
          <input
            type="name"
            className="input"
            {...register("name", { required: true })}
            placeholder="Name"
          />
          <label>Upload Your Image</label>
          <input
            type="file"
            className="file-input"
            {...register("file", { required: true })}
          />
          <label className="label">Email</label>
          <input
            type="email"
            {...register("email", { required: true })}
            className="input"
            placeholder="Email"
          />
          {errors.email?.type === "required" && (
            <p className="text-red-500">Email Adress is required</p>
          )}

          <label className="label">Password</label>
          <input
            type="password"
            {...register("password", {
              required: true,
              minLength: 6,
              pattern: /^[A-Za-z]+$/i,
            })}
            className="input"
            placeholder="Password"
          />
          {errors.password?.type === "required" && (
            <p className="text-red-500">enter valid password</p>
          )}
          {errors.password?.type === "minLength" && (
            <p className="text-red-500">
              password minimum 6 character or longer
            </p>
          )}
          {errors.password?.type === "pattern" && (
            <p className="text-red-500">
              password required one uppercase one speacial character
            </p>
          )}

          <button className="btn btn-neutral mt-4">Login</button>
        </fieldset>
      </form>
      <button
        onClick={handleGoogleSignIn}
        className="btn mt-4 bg-white w-full text-black border-[#e5e5e5]"
      >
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

export default RegisterForm;
