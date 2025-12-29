import axios from 'axios';


// export const baseURL:string= 'http://localhost:8081/v1'
// export const baseURL:string= 'http://localhost:8080/brasspring/v1'
export const baseURL:string= '/brasspring/v1'

const axiosClient = axios.create({

  baseURL:baseURL,


  withCredentials: true, 
  headers: {
    'Content-Type': 'application/json',
  },
});


export default axiosClient;
