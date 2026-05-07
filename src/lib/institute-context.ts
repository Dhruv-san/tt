import { db } from './db';

export interface InstituteConfig {
  id: string;
  subdomain: string;
  displayName: string;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
}

export async function getInstituteConfig(subdomain: string): Promise<InstituteConfig | null> {
  try {
    const institute: any = await (db as any).institute.findUnique({
      where: { subdomain }
    });

    if (!institute) return null;

    return {
      id: institute.id,
      subdomain: institute.subdomain,
      displayName: institute.displayName,
      logoUrl: institute.logoUrl,
      primaryColor: institute.primaryColor,
      secondaryColor: institute.secondaryColor
    };
  } catch (error) {
    console.error("[B2B] Error fetching institute config:", error);
    return null;
  }
}
