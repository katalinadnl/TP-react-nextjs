import Image from 'next/image';
import { Pokemon } from '../types/pokemon';

interface PokemonCardProps {
  pokemon: Pokemon;
}

export default function PokemonCard({ pokemon }: PokemonCardProps) {
  return (
    <div className="relative rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-200 h-110 w-70 group">
      {/* Background Image */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50">
        <Image
          src={pokemon.image}
          alt={pokemon.name}
          fill
          className="object-contain opacity-80"
          priority={false}
        />
      </div>

      {/* Pokemon ID Badge */}
      <div className="absolute top-3 right-3 bg-white backdrop-blur-2xl text-gray-900 text-sm font-bold px-3 py-1.5 rounded-md shadow-md">
        #{pokemon.pokedexId.toString().padStart(3, '0')}
      </div>

      {/* Content Box */}
      <div className="absolute bottom-0 left-0 right-0 backdrop-blur-2xl p-4 m-3 rounded-lg shadow-lg text-center">
        <h3 className="text-xl font-bold text-gray-900 capitalize mb-3">
          {pokemon.name}
        </h3>
        <div className="flex flex-wrap gap-2 justify-center">
          {pokemon.types.map((type) => (
            <div
              key={type.id}
              className="bg-blue-100 rounded-full px-4 py-1.5 text-sm"
            >
              <span className="text-blue-800 font-semibold">{type.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}