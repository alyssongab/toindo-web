import { Client, Language } from "@googlemaps/google-maps-services-js";
import { NextRequest, NextResponse } from "next/server";

const client = new Client({});
const DEBUG = process.env.NEXT_PUBLIC_DEBUG_AUTOCOMPLETE === "true" || process.env.DEBUG_AUTOCOMPLETE === "true";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const placeId = searchParams.get("place_id");

    if (!placeId) {
      return NextResponse.json({ error: "place_id é obrigatório" }, { status: 400 });
    }

    const response = await client.placeDetails({
      params: {
        place_id: placeId,
        key: process.env.GOOGLE_MAPS_API_KEY!,
  fields: ["geometry", "formatted_address", "address_components"],
  language: Language.pt_BR,
      },
    });

    const result = response.data.result;
    if (DEBUG) {
      console.log("[place-details] status", response.data.status, "hasGeom", !!result?.geometry?.location);
    }

    const coordinates = result?.geometry?.location
      ? { lat: result.geometry.location.lat, lng: result.geometry.location.lng }
      : undefined;

    return NextResponse.json({
      coordinates,
      formattedAddress: result?.formatted_address,
      status: response.data.status,
    });
  } catch (error) {
    console.error("Erro no place-details:", error);
    return NextResponse.json({ error: "Erro ao buscar detalhes do lugar" }, { status: 500 });
  }
}
