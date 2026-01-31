import { secretsApi } from "../secrets-api";
import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

// Mock the API client
jest.mock("@/api/client");

describe("secretsApi", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("list", () => {
    it("should fetch secrets list with all parameters", async () => {
      const mockResponse = {
        data: {
          data: [
            {
              id: 1,
              name: "API_KEY",
              team_id: 1,
              key_type: "API Key",
              expires_at: null,
              expires_in_days: null,
              status: "active",
              encryption_version: 1,
              last_rotated_at: null,
              created_by: 1,
              created_at: "2024-01-01T00:00:00Z",
              updated_at: "2024-01-01T00:00:00Z",
            },
          ],
          total: 1,
        },
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const params = {
        team_id: 1,
        skip: 0,
        limit: 10,
        search: "API",
        key_type: "API Key",
        status: "active",
        sort_by: "name",
        sort_order: "asc",
      };

      const result = await secretsApi.list(params);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRETS, { params });
      expect(result).toEqual(mockResponse.data);
    });

    it("should fetch secrets list with minimal parameters", async () => {
      const mockResponse = {
        data: {
          data: [],
          total: 0,
        },
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const params = { team_id: 1 };
      const result = await secretsApi.list(params);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRETS, { params });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe("getStats", () => {
    it("should fetch secret statistics for a team", async () => {
      const mockResponse = {
        data: {
          total_count: 10,
          active_count: 8,
          expiring_soon_count: 1,
        },
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.getStats(1);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_STATS, {
        params: { team_id: 1 },
      });
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe("get", () => {
    it("should fetch a single secret by ID", async () => {
      const mockResponse = {
        data: {
          id: 1,
          name: "API_KEY",
          team_id: 1,
        },
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.get(1);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_BY_ID(1));
      expect(result).toEqual(mockResponse);
    });
  });

  describe("create", () => {
    it("should create a new secret", async () => {
      const mockSecret = {
        name: "NEW_API_KEY",
        value: "secret-value",
        team_id: 1,
        key_type: "API Key",
      };

      const mockResponse = { data: { id: 1, ...mockSecret } };

      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.create(mockSecret);

      expect(apiClient.post).toHaveBeenCalledWith(API_ENDPOINTS.SECRETS, mockSecret);
      expect(result).toEqual(mockResponse);
    });
  });

  describe("update", () => {
    it("should update an existing secret", async () => {
      const mockUpdate = {
        name: "UPDATED_API_KEY",
        key_type: "Token",
      };

      const mockResponse = { data: { id: 1, ...mockUpdate } };

      (apiClient.put as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.update(1, mockUpdate);

      expect(apiClient.put).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_BY_ID(1), mockUpdate);
      expect(result).toEqual(mockResponse);
    });
  });

  describe("delete", () => {
    it("should delete a secret", async () => {
      const mockResponse = { data: { message: "Secret deleted" } };

      (apiClient.delete as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.delete(1);

      expect(apiClient.delete).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_BY_ID(1));
      expect(result).toEqual(mockResponse);
    });
  });

  describe("rotate", () => {
    it("should rotate a secret with new value", async () => {
      const newValue = "new-secret-value";
      const mockResponse = { data: { message: "Secret rotated successfully" } };

      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.rotate(1, newValue);

      expect(apiClient.post).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_ROTATE(1), {
        new_value: newValue,
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe("generateRandom", () => {
    it("should generate random secret without parameters", async () => {
      const mockResponse = { data: { value: "random-secret" } };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.generateRandom();

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_GENERATE_RANDOM, {
        params: {},
      });
      expect(result).toEqual(mockResponse);
    });

    it("should generate random secret with length parameter", async () => {
      const mockResponse = { data: { value: "random-secret-32" } };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.generateRandom(32);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_GENERATE_RANDOM, {
        params: { length: 32 },
      });
      expect(result).toEqual(mockResponse);
    });

    it("should generate random secret with length and charset parameters", async () => {
      const mockResponse = { data: { value: "ABCD1234" } };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.generateRandom(8, "alphanumeric");

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_GENERATE_RANDOM, {
        params: { length: 8, charset: "alphanumeric" },
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe("getVersions", () => {
    it("should fetch secret versions without limit", async () => {
      const mockResponse = {
        data: [
          { version: 2, created_at: "2024-01-02T00:00:00Z" },
          { version: 1, created_at: "2024-01-01T00:00:00Z" },
        ],
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.getVersions(1);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_VERSIONS(1), {
        params: { limit: undefined },
      });
      expect(result).toEqual(mockResponse);
    });

    it("should fetch secret versions with limit", async () => {
      const mockResponse = {
        data: [{ version: 2, created_at: "2024-01-02T00:00:00Z" }],
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.getVersions(1, 1);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_VERSIONS(1), {
        params: { limit: 1 },
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe("rollback", () => {
    it("should rollback secret to a specific version without reason", async () => {
      const mockResponse = { data: { message: "Rollback successful" } };

      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.rollback(1, 2);

      expect(apiClient.post).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_ROLLBACK(1), {
        version: 2,
        reason: undefined,
      });
      expect(result).toEqual(mockResponse);
    });

    it("should rollback secret to a specific version with reason", async () => {
      const mockResponse = { data: { message: "Rollback successful" } };

      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.rollback(1, 2, "Reverting to stable version");

      expect(apiClient.post).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_ROLLBACK(1), {
        version: 2,
        reason: "Reverting to stable version",
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe("getLogs", () => {
    it("should fetch secret logs with all parameters", async () => {
      const mockResponse = {
        data: [
          {
            id: 1,
            action: "create",
            user_id: 1,
            created_at: "2024-01-01T00:00:00Z",
          },
        ],
      };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const params = {
        team_id: 1,
        secret_id: 1,
        action: "create",
        user_id: 1,
        start_date: "2024-01-01",
        end_date: "2024-01-31",
        skip: 0,
        limit: 10,
      };

      const result = await secretsApi.getLogs(params);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_LOGS, { params });
      expect(result).toEqual(mockResponse);
    });

    it("should fetch secret logs with minimal parameters", async () => {
      const mockResponse = { data: [] };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const params = { team_id: 1 };
      const result = await secretsApi.getLogs(params);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_LOGS, { params });
      expect(result).toEqual(mockResponse);
    });
  });

  describe("exportLogs", () => {
    it("should export secret logs in JSON format", async () => {
      const mockResponse = { data: { export_url: "https://export.url" } };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const params = {
        team_id: 1,
        format: "json" as const,
      };

      const result = await secretsApi.exportLogs(params);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_LOGS_EXPORT, { params });
      expect(result).toEqual(mockResponse);
    });

    it("should export secret logs with all parameters", async () => {
      const mockResponse = { data: { export_url: "https://export.url" } };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const params = {
        team_id: 1,
        format: "csv" as const,
        secret_id: 1,
        action: "view",
        start_date: "2024-01-01",
        end_date: "2024-01-31",
        limit: 100,
      };

      const result = await secretsApi.exportLogs(params);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_LOGS_EXPORT, { params });
      expect(result).toEqual(mockResponse);
    });
  });

  describe("verifyHashChain", () => {
    it("should verify hash chain for a team", async () => {
      const mockResponse = { data: { valid: true, message: "Hash chain is valid" } };

      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await secretsApi.verifyHashChain(1);

      expect(apiClient.get).toHaveBeenCalledWith(API_ENDPOINTS.SECRET_LOGS_VERIFY_CHAIN, {
        params: { team_id: 1 },
      });
      expect(result).toEqual(mockResponse);
    });
  });
});
