import { useEffect, useState } from "react";
import List from "../components/List";
import { Button } from "../components/ui/button";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchShowTimes, removeShowTime } from "../store/slices/showTimeSlice";
import { fetchMovies, removeMovie } from "../store/slices/moviesSlice";
import type { Theater } from "../types";
import { useNavigate } from "react-router-dom";
import CreateShowTimeForm from "../components/CreateShowTimeForm";
import CreateMovieForm from "../components/CreateMovieForm";
const AdminPage: React.FC = () => {

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { movies } = useAppSelector((state) => state.movies);
  const { showTimes } = useAppSelector((state) => state.showTimes);
  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [isCreatingShowTime, setIsCreatingShowTime] = useState(false);
  const [isCreatingMovie, setIsCreatingMovie] = useState(false);

  useEffect(() => {
    dispatch(fetchShowTimes());
    dispatch(fetchMovies());
    
    fetch("http://localhost:3001/theaters")
      .then((response) => response.json())
      .then((data) => {
        setTheaters(data);
      });
  }, [dispatch]);

  const handleDeleteMovie = (id: string) => {
    dispatch(removeMovie(id));
  };

  const handleDeleteShowtime = (id: string) => {
    dispatch(removeShowTime(id));
  };

  const getShowTimeTheaterName = (theaterId: string) => {
    const theaterName = theaters?.find((theater) => theater.id === theaterId);
    return theaterName ? theaterName.name : "Unknown Theater";
  };

  const getShowTimeMovieName = (showtimeId: string) => {
    const movieName = movies.find((movie) => movie.id === showtimeId);
    return movieName ? movieName.title : "Unknown Movie";
  };

  if (isCreatingMovie) {
    return (
      <CreateMovieForm onSuccess={() => setIsCreatingMovie(false)} />
    );
  }

  if(isCreatingShowTime){
    return (
      <CreateShowTimeForm theaters={theaters} onSuccess={() => setIsCreatingShowTime(false)} />
    );
  }

  return (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 flex flex-col items-center py-12 px-6">
    <div className="w-full max-w-5xl bg-slate-900 rounded-3xl shadow-2xl p-10">
      <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-10 text-center tracking-tight drop-shadow-lg">
        Admin Dashboard
      </h1>

      <div className="mb-10 flex flex-col md:flex-row md:justify-between gap-4 md:gap-2">
        <Button className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg shadow transition-all" onClick={() => navigate("/")}>
          Go to Movies
        </Button>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg shadow-lg transition-transform transform hover:scale-105" onClick={() => setIsCreatingShowTime(true)}>
          Create New Show Time
        </Button>
        <Button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg shadow-lg transition-transform transform hover:scale-105" onClick={() => setIsCreatingMovie(true)}>
          Add New Movie
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Movies Section */}
        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-shadow">
          <h2 className="text-2xl md:text-3xl font-bold text-blue-400 mb-6 border-b border-blue-500 pb-2">Movies</h2>
          <List
            title="Movies"
            items={movies}
            renderItem={(movie) => (
              <div className="flex items-center justify-between gap-4 bg-slate-700 rounded-xl p-4 mb-3 hover:shadow-xl hover:bg-slate-600 transition-all">
                <span className="text-lg md:text-xl text-white font-semibold">{movie.title}</span>
                <Button className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded shadow transition-colors" onClick={() => handleDeleteMovie(movie.id)}>
                  Delete
                </Button>
              </div>
            )}
          />
        </div>

        {/* Showtimes Section */}
        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-shadow">
          <h2 className="text-2xl md:text-3xl font-bold text-blue-400 mb-6 border-b border-blue-500 pb-2">Showtimes</h2>
          <List
            title="Showtimes"
            items={showTimes}
            renderItem={(showtime) => (
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-slate-700 rounded-xl p-4 mb-3 hover:shadow-xl hover:bg-slate-600 transition-all">
                <div className="flex-1 text-white space-y-1">
                  <p className="font-semibold">Theater: <span className="text-blue-300">{getShowTimeTheaterName(showtime.theaterId)}</span></p>
                  <p className="font-semibold">Movie: <span className="text-blue-300">{getShowTimeMovieName(showtime.movieId)}</span></p>
                  <p className="text-sm text-slate-400">Start: {showtime.startTime}</p>
                  <p className="text-sm text-slate-400">End: {showtime.endTime}</p>
                </div>
                <Button className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded shadow transition-colors" onClick={() => handleDeleteShowtime(showtime.id)}>
                  Delete
                </Button>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  </div>
);
}

export default AdminPage;
