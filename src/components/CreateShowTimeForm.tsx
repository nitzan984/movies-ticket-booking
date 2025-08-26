import { useForm, type SubmitHandler } from "react-hook-form";
import { type Showtime, type Theater } from "../types";
import { useAppDispatch, useAppSelector } from "../store";
import { createNewShowTime } from "../store/slices/showTimeSlice";
import { toast } from "sonner";
import { nanoid } from "nanoid";
import { setSelectedShowtime } from "../store/slices/showTimeSlice";

interface CreateShowTimeProps {
  theaters: Theater[];
  onSuccess: () => void;
}

const CreateShowTimeForm: React.FC<CreateShowTimeProps> = ({
  theaters,
  onSuccess,
}) => {

  const dispatch = useAppDispatch();
  const { movies } = useAppSelector((state) => state.movies);
  const showTimeId = nanoid();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Showtime>();

  const onSubmit: SubmitHandler<Showtime> = async (data) => {
    try {
      const showTime = { ...data, id: showTimeId ,rows: ["A", "B", "C", "D", "E"] , seatsPerRow: 10, availableSeats: 50, totalSeats: 50, price: 10};
      const res = await dispatch(createNewShowTime(showTime));
      if ('error' in res) {
        throw new Error(res.error.message);
      }
      onSuccess();
      dispatch(setSelectedShowtime(showTime));
    } catch (e) {
      toast.error(
        "Failed to create show time",
        e instanceof Error ? { description: e.message } : undefined
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100 p-4 text-black">
  <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-10">
    <h2 className="text-3xl font-extrabold text-purple-700 mb-8 text-center">
      Create New Show Time
    </h2>

    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Theater */}
      <div className="flex flex-col">
        <label className="text-gray-700 mb-2 font-medium">Theater</label>
        <select
          {...register("theaterId", { required: "Theater is required" })}
          className={`w-full p-3 rounded-lg border ${
            errors.theaterId ? "border-red-500" : "border-gray-300"
          } focus:outline-none focus:ring-2 focus:ring-purple-300 transition`}
          defaultValue=""
        >
          <option value="" disabled>Select a theater</option>
          {theaters.map((theater) => (
            <option key={theater.id} value={theater.id}>{theater.name}</option>
          ))}
        </select>
        {errors.theaterId && (
          <span className="text-red-500 text-sm mt-1">{errors.theaterId.message}</span>
        )}
      </div>

      {/* Movie */}
      <div className="flex flex-col">
        <label className="text-gray-700 mb-2 font-medium">Movie</label>
        <select
          {...register("movieId", { required: "Movie is required" })}
          className={`w-full p-3 rounded-lg border ${
            errors.movieId ? "border-red-500" : "border-gray-300"
          } focus:outline-none focus:ring-2 focus:ring-purple-300 transition`}
          defaultValue=""
        >
          <option value="" disabled>Select a movie</option>
          {movies.map((movie) => (
            <option key={movie.id} value={movie.id}>{movie.title}</option>
          ))}
        </select>
        {errors.movieId && (
          <span className="text-red-500 text-sm mt-1">{errors.movieId.message}</span>
        )}
      </div>

      {/* Start & End Time */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label className="text-gray-700 mb-2 font-medium">Start Time</label>
          <input
            type="datetime-local"
            defaultValue={new Date().toISOString().slice(0, 16)}
            {...register("startTime", { required: "Start time is required" })}
            className={`w-full p-3 rounded-lg border ${
              errors.startTime ? "border-red-500" : "border-gray-300"
            } focus:outline-none focus:ring-2 focus:ring-purple-300 transition`}
          />
          {errors.startTime && (
            <span className="text-red-500 text-sm mt-1">{errors.startTime.message}</span>
          )}
        </div>

        <div className="flex flex-col">
          <label className="text-gray-700 mb-2 font-medium">End Time</label>
          <input
            type="datetime-local"
            defaultValue={new Date().toISOString().slice(0, 16)}
            {...register("endTime", { required: "End time is required" })}
            className={`w-full p-3 rounded-lg border ${
              errors.endTime ? "border-red-500" : "border-gray-300"
            } focus:outline-none focus:ring-2 focus:ring-purple-300 transition`}
          />
          {errors.endTime && (
            <span className="text-red-500 text-sm mt-1">{errors.endTime.message}</span>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 rounded-xl shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50"
      >
        {isSubmitting ? "Creating..." : "Create Show Time"}
      </button>
    </form>
  </div>
</div>

  );
};

export default CreateShowTimeForm;
