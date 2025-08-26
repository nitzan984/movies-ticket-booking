import { createSlice, type PayloadAction, createAsyncThunk } from "@reduxjs/toolkit"
import type { Movie } from "../../types"
interface MoviesState {
  movies: Movie[]
  filteredMovies: Movie[]
  selectedGenres: string[]
  selectedRatings: string[]
  searchQuery: string
  loading: boolean
  error: string | null
}

const initialState: MoviesState = {
  movies: [],
  filteredMovies: [],
  selectedGenres: [],
  selectedRatings: [],
  searchQuery: "",
  loading: false,
  error: null,
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001"

export const fetchMovies = createAsyncThunk<Movie[], void, { rejectValue: string }>(
  "movies/fetchMovies",
  async (_, { rejectWithValue }) => {
    try {

      const response = await fetch(`${API_BASE_URL}/movies`)
      if (!response.ok) {
        throw new Error(`Failed to fetch movies (${response.status}: ${response.statusText})`)
      }
      const data: Movie[] = await response.json()
      return data
    } catch (error: unknown) {
      let errorMessage = "An unknown error occurred while fetching movies"
      if (error instanceof Error) {
        errorMessage = error.message
      }
      return rejectWithValue(errorMessage)
    }
  },
)

export const removeMovie = createAsyncThunk<string, string, { rejectValue: string }>(
  "movies/removeMovie",
  async (id, { rejectWithValue }) => {
    if (!id || typeof id !== "string") {
      return rejectWithValue("Invalid movie ID provided")
    }

    try {
      const response = await fetch(`${API_BASE_URL}/movies/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error(`Failed to delete movie (${response.status}: ${response.statusText})`)
      }
      return id
    } catch (error: unknown) {
      let errorMessage = "An unknown error occurred while deleting movie"
      if (error instanceof Error) {
        errorMessage = error.message
      }
      return rejectWithValue(errorMessage)
    }
  },
)

export const createNewMovie = createAsyncThunk<Movie, Omit<Movie, "id">, { rejectValue: string }>(
  "movies/createNewMovie",
  async (movieData, { rejectWithValue }) => {
    if (!movieData || !movieData.title || !movieData.genre || !movieData.rating) {
      return rejectWithValue("Invalid movie data: title, genre, and rating are required")
    }

    try {
      const response = await fetch(`${API_BASE_URL}/movies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(movieData),
      })
      if (!response.ok) {
        throw new Error(`Failed to create movie (${response.status}: ${response.statusText})`)
      }
      const data: Movie = await response.json()
      return data
    } catch (error: unknown) {
      let errorMessage = "An unknown error occurred while creating movie"
      if (error instanceof Error) {
        errorMessage = error.message
      }
      return rejectWithValue(errorMessage)
    }
  },
)

const moviesSlice = createSlice({
  name: "movies",
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
      filterMovies(state)
    },
    setSelectedGenres: (state, action: PayloadAction<string[]>) => {
      state.selectedGenres = action.payload
      filterMovies(state)
    },
    setSelectedRatings: (state, action: PayloadAction<string[]>) => {
      state.selectedRatings = action.payload
      filterMovies(state)
    },
    deleteMovie: (state, action: PayloadAction<string>) => {
      state.movies = state.movies.filter((movie) => movie.id !== action.payload)
      filterMovies(state)
    },
    addMovie: (state, action: PayloadAction<Movie>) => {
      const existingMovie = state.movies.find((movie) => movie.id === action.payload.id)
      if (!existingMovie) {
        state.movies.push(action.payload)
        filterMovies(state)
      }
    },
    clearFilters: (state) => {
      state.selectedGenres = []
      state.selectedRatings = []
      state.searchQuery = ""
      state.filteredMovies = state.movies
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMovies.fulfilled, (state, action: PayloadAction<Movie[]>) => {
        state.loading = false
        state.movies = action.payload
        filterMovies(state)
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || "Something went wrong while fetching movies"
        state.movies = []
        state.filteredMovies = []
      })
      .addCase(removeMovie.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(removeMovie.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false
        state.movies = state.movies.filter((movie) => movie.id !== action.payload)
        filterMovies(state)
      })
      .addCase(removeMovie.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || "Something went wrong while deleting movie"
      })
      .addCase(createNewMovie.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createNewMovie.fulfilled, (state, action: PayloadAction<Movie>) => {
        state.loading = false
        const existingMovie = state.movies.find((movie) => movie.id === action.payload.id)
        if (!existingMovie) {
          state.movies.push(action.payload)
          filterMovies(state)
        }
      })
      .addCase(createNewMovie.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || "Something went wrong while creating movie"
      })
  },
})

const filterMovies = (state: MoviesState) => {
  let filtered = state.movies

  // Filter by search query
  if (state.searchQuery) {
    filtered = filtered.filter((movie) => movie.title.toLowerCase().includes(state.searchQuery.toLowerCase()))
  }

  // Filter by genres
  if (state.selectedGenres.length > 0) {
    filtered = filtered.filter((movie) => movie.genre.some((genre) => state.selectedGenres.includes(genre)))
  }

  // Filter by ratings
  if (state.selectedRatings.length > 0) {
    filtered = filtered.filter((movie) => state.selectedRatings.includes(movie.rating))
  }

  state.filteredMovies = filtered
}

export const {
  setSearchQuery,
  setSelectedGenres,
  setSelectedRatings,
  clearFilters,
  deleteMovie,
  addMovie,
  clearError,
} = moviesSlice.actions
export default moviesSlice.reducer
