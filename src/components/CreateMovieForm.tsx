import { nanoid } from "nanoid";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useAppDispatch } from "../store";
import { createNewMovie } from "../store/slices/moviesSlice";
import type { Movie } from "../types";

interface CreateMovieFormProps {
  onSuccess: () => void;
}

const CreateMovieForm: React.FC<CreateMovieFormProps> = ({ onSuccess }) => {
  const dispatch = useAppDispatch();
  const movieId = nanoid(6);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Movie>();

  const onSubmit: SubmitHandler<Movie> = async (data) => {
    const movie = { ...data, id: movieId };
    await dispatch(createNewMovie(movie));
    onSuccess();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 to-pink-100 p-4 text-black">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-10">
        <h2 className="text-3xl font-extrabold text-pink-700 mb-8 text-center drop-shadow-md">
          Create New Movie
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Movie Title */}
          <div className="flex flex-col">
            <label className="text-gray-700 mb-2 font-medium">
              Movie Title
            </label>
            <input
              type="text"
              placeholder="Movie Title"
              {...register("title", { required: "Title is required" })}
              className={`w-full p-3 rounded-lg border ${
                errors.title ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-pink-300 transition`}
              defaultValue="Lion King"
            />
            {errors.title && (
              <span className="text-red-500 text-sm mt-1">
                {errors.title.message}
              </span>
            )}
          </div>

          {/* Genre */}
          <div className="flex flex-col">
            <label className="text-gray-700 mb-2 font-medium">Genre</label>
            <input
              type="text"
              placeholder="Genre"
              {...register("genre", { required: "Genre is required" })}
              className={`w-full p-3 rounded-lg border ${
                errors.genre ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-pink-300 transition`}
              defaultValue="Crime, Drama"
            />
            {errors.genre && (
              <span className="text-red-500 text-sm mt-1">
                {errors.genre.message}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col">
            <label className="text-gray-700 mb-2 font-medium">
              Description
            </label>
            <textarea
              placeholder="Description"
              {...register("description", {
                required: "Description is required",
              })}
              className={`w-full p-3 rounded-lg border ${
                errors.description ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-pink-300 transition resize-none h-32`}
              defaultValue="A young lion prince flees his kingdom after the death of his father."
            />
            {errors.description && (
              <span className="text-red-500 text-sm mt-1">
                {errors.description.message}
              </span>
            )}
          </div>

          {/* Rating & Release Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Rating */}
            <div className="flex flex-col">
              <label className="text-gray-700 mb-2 font-medium">Rating</label>
              <input
                type="text"
                placeholder="Rating"
                {...register("rating", { required: "Rating is required" })}
                className={`w-full p-3 rounded-lg border ${
                  errors.rating ? "border-red-500" : "border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-pink-300 transition`}
                defaultValue="PG"
              />
              {errors.rating && (
                <span className="text-red-500 text-sm mt-1">
                  {errors.rating.message}
                </span>
              )}
            </div>

            {/* Release Date */}
            <div className="flex flex-col">
              <label className="text-gray-700 mb-2 font-medium">
                Release Date
              </label>
              <input
                type="date"
                {...register("releaseDate", {
                  required: "Release date is required",
                })}
                className={`w-full p-3 rounded-lg border ${
                  errors.releaseDate ? "border-red-500" : "border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-pink-300 transition`}
                defaultValue="2019-07-19"
              />
              {errors.releaseDate && (
                <span className="text-red-500 text-sm mt-1">
                  {errors.releaseDate.message}
                </span>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-3 rounded-xl shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create Movie"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateMovieForm;
