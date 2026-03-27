export interface JwtUser {
  sub: string;
  email: string;
  tenantId: string;
  name: string;
  permissions: string[];
}
