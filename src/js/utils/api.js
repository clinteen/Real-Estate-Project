import axios from "axios";

const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // const originalRequest = error.config;
    // console.log(originalRequest._retry);

    // Only try refresh route once per request
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await axios.post(
          "/api/v1/users/update-refreshToken",
          {},
          { withCredentials: true },
        );
        // Retry the original failed request
        return api(originalRequest);
      } catch (retryError) {
        window.location.href = "/login";
        return Promise.reject(retryError);
      }
    }
    return Promise.reject(error);
  },
);

// import axios from "axios";

// const api = axios.create({
//   baseURL: "/api/v1",
//   withCredentials: true,
// });

// let refreshPromise = null;

// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       try {
//         // If a refresh is already in flight, reuse it instead of firing a new one
//         if (!refreshPromise) {
//           refreshPromise = axios
//             .post(
//               "/api/v1/users/update-refreshToken",
//               {},
//               { withCredentials: true },
//             )
//             .finally(() => {
//               refreshPromise = null;
//             });
//         }

//         await refreshPromise;
//         return api(originalRequest);
//       } catch (retryError) {
//         window.location.href = "/login";
//         return Promise.reject(retryError);
//       }
//     }
//     return Promise.reject(error);
//   },
// );

export default api;
