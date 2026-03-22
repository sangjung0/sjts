import { logger } from "@sj/sjts/logger";
import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";

export function generateAPI(baseURL: string) {
  const api = axios.create({
    baseURL: baseURL,
    timeout: 10000,
  });

  api.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response) {
        logger.error(`HTTP ${error.response.status}:`, error.response.data);
      } else {
        logger.error(error);
      }
      return Promise.reject(error);
    },
  );

  return api;
}

export function defaultRequests(api: AxiosInstance) {
  const request = async <T>(config: AxiosRequestConfig): Promise<T> => {
    const res = await api.request<T>(config);
    return res.data;
  };

  const get = async <T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    return request<T>({ ...config, method: "GET", url });
  };

  const post = async <T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    return request<T>({ ...config, method: "POST", url, data });
  };

  const patch = async <T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    return request<T>({ ...config, method: "PATCH", url, data });
  };

  const del = async <T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    return request<T>({ ...config, method: "DELETE", url });
  };

  return {
    request,
    get,
    post,
    patch,
    del,
  };
}
