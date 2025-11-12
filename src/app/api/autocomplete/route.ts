import { Client } from "@googlemaps/google-maps-services-js";
import { NextRequest, NextResponse } from "next/server";

const client = new Client({});
const DEBUG = process.env.NEXT_PUBLIC_DEBUG_AUTOCOMPLETE === 'true' || process.env.DEBUG_AUTOCOMPLETE === 'true';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const input = searchParams.get('input');

        if (!input || input.length < 3) {
            if (DEBUG) console.log('[autocomplete] short input', input);
            return NextResponse.json({ predictions: [] });
        }

        const response = await client.placeAutocomplete({
            params: {
                input: input,
                key: process.env.GOOGLE_MAPS_API_KEY!,
                language: "pt-BR",
                components: ["country:br"],
            }
        });
        if (DEBUG) console.log('[autocomplete] status', response.data.status, 'results', response.data.predictions.length);


        // Mapear predictions para incluir coordenadas
        const predictionsWithCoordinates = await Promise.all(
            response.data.predictions.map(async (prediction) => {
                // Obter detalhes do lugar para pegar coordenadas
                try {
                    const placeDetails = await client.placeDetails({
                        params: {
                            place_id: prediction.place_id,
                            key: process.env.GOOGLE_MAPS_API_KEY!,
                            fields: ['geometry', 'formatted_address', 'address_components']
                        }
                    });
                    if (DEBUG) console.log('[autocomplete:details]', prediction.place_id, !!placeDetails.data.result?.geometry?.location);

                    return {
                        ...prediction,
                        coordinates: {
                            lat: placeDetails.data.result?.geometry?.location?.lat || 0,
                            lng: placeDetails.data.result?.geometry?.location?.lng || 0
                        },
                        formattedAddress: placeDetails.data.result?.formatted_address
                    };
                } catch (error) {
                    console.error('Erro ao buscar detalhes do lugar:', error);
                    return {
                        ...prediction,
                        coordinates: { lat: 0, lng: 0 }
                    };
                }
            })
        );

        return NextResponse.json({
            predictions: predictionsWithCoordinates,
            status: response.data.status,
            ...(DEBUG ? { debug: { total_results: response.data.predictions.length, input_used: input } } : {})
        });

    } catch (error) {
        console.error('Erro no autocomplete:', error);
        return NextResponse.json(
            { error: 'Erro ao buscar endereços' },
            { status: 500 }
        );
    }
}