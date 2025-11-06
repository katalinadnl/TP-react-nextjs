'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import PokemonCard from './components/PokemonCard'
import PokemonModal from './components/PokemonModal'
import { Pokemon, PokemonType } from './types/pokemon'

const API_BASE_URL = 'https://nestjs-pokedex-api.vercel.app'

export default function Home() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([])
  const [allTypes, setAllTypes] = useState<PokemonType[]>([])
  const [loading, setLoading] = useState(false)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [searchName, setSearchName] = useState('')
  const [searchTerms, setSearchTerms] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<number[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [limit, setLimit] = useState(50)
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null)
  const observerTarget = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/types`)
        const data = await response.json()
        setAllTypes(data)
      } catch (error) {
        console.error('Error fetching types:', error)
      }
    }
    fetchTypes()
  }, [])

  const fetchPokemons = useCallback(
    async (reset = false) => {
      if (loading) return

      setLoading(true)
      const currentOffset = reset ? 0 : offset

      try {
        const response = await fetch(
          `${API_BASE_URL}/pokemons?limit=${limit}&offset=${currentOffset}`
        )
        const data: Pokemon[] = await response.json()

        if (reset) {
          setPokemons(data)
          setOffset(limit)
        } else {
          setPokemons((prev) => [...prev, ...data])
          setOffset((prev) => prev + limit)
        }

        setHasMore(data.length === limit)
      } catch (error) {
        console.error('Error fetching pokemons:', error)
      } finally {
        setLoading(false)
      }
    },
    [offset, loading, limit]
  )

  const fetchPokemonsRef = useRef(fetchPokemons)
  useEffect(() => {
    fetchPokemonsRef.current = fetchPokemons
  }, [fetchPokemons])

  useEffect(() => {
    setPokemons([])
    setOffset(0)
    setHasMore(true)
    setLoading(false)

    const timeoutId = setTimeout(() => {
      fetchPokemonsRef.current(true)
    }, 0)

    return () => clearTimeout(timeoutId)
  }, [limit])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && pokemons.length > 0) {
          fetchPokemons()
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, loading, fetchPokemons, pokemons.length])

  const filteredPokemons = pokemons.filter((pokemon) => {
    const matchesName =
      searchTerms.length === 0 ||
      searchTerms.some((term) => pokemon.name.toLowerCase().includes(term.toLowerCase()))
    const matchesTypes =
      selectedTypes.length === 0 ||
      selectedTypes.every((typeId) => pokemon.types.some((t) => t.id === typeId))
    return matchesName && matchesTypes
  })

  const toggleType = (typeId: number) => {
    setSelectedTypes((prev) =>
      prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]
    )
  }

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit)
  }

  const handleSearchSubmit = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault()
    const trimmedSearch = searchName.trim()
    if (trimmedSearch && !searchTerms.includes(trimmedSearch)) {
      setSearchTerms([...searchTerms, trimmedSearch])
      setSearchName('')
    }
  }

  const removeSearchTerm = (term: string) => {
    setSearchTerms(searchTerms.filter((t) => t !== term))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8 text-center ">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Pokedex</h1>
        </header>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="search" className="block text-sm font-semibold text-gray-900 mb-2">
                Rechercher le nom du pokemon
              </label>
              <form onSubmit={handleSearchSubmit}>
                <input
                  id="search"
                  type="text"
                  placeholder="Nom du pokemon..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchSubmit(e)
                    }
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900"
                />
              </form>
              {searchTerms.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {searchTerms.map((term) => (
                    <span
                      key={term}
                      className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold"
                    >
                      {term}
                      <button
                        onClick={() => removeSearchTerm(term)}
                        className="hover:text-green-900"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </span>
                  ))}
                  <button
                    onClick={() => setSearchTerms([])}
                    className="text-sm text-green-600 hover:text-green-800 font-semibold"
                  >
                    Retirer tout
                  </button>
                </div>
              )}
            </div>
            <div>
              <label htmlFor="limit" className="block text-sm font-semibold text-gray-900 mb-2">
                Pokemons par page
              </label>
              <select
                id="limit"
                value={limit}
                onChange={(e) => handleLimitChange(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 bg-white"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={150}>150</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">Type</label>
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-left flex items-center justify-between focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 transition-colors"
              >
                <span className="text-gray-400 font-medium">
                  {selectedTypes.length === 0
                    ? 'Choisir type...'
                    : `${selectedTypes.length} type${selectedTypes.length > 1 ? 's' : ''} selectionnés`}
                </span>
                <svg
                  className={`w-5 h-5 text-gray-600 transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isDropdownOpen && (
                <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                  {allTypes.map((type) => (
                    <label
                      key={type.id}
                      className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type.id)}
                        onChange={() => toggleType(type.id)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="ml-3 text-gray-900 font-medium">{type.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {selectedTypes.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedTypes.map((typeId) => {
                  const type = allTypes.find((t) => t.id === typeId)
                  return type ? (
                    <span
                      key={typeId}
                      className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold"
                    >
                      {type.name}
                      <button onClick={() => toggleType(typeId)} className="hover:text-blue-900">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </span>
                  ) : null
                })}
                <button
                  onClick={() => setSelectedTypes([])}
                  className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                >
                  Retirer tout
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mb-4 text-gray-600">
          Affichage de {filteredPokemons.length} Pokemon{filteredPokemons.length !== 1 ? 's' : ''}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredPokemons.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              onClick={() => setSelectedPokemonId(pokemon.pokedexId)}
            />
          ))}
        </div>

        {selectedPokemonId && (
          <PokemonModal pokedexId={selectedPokemonId} onClose={() => setSelectedPokemonId(null)} />
        )}

        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        )}

        {hasMore && !loading && filteredPokemons.length > 0 && (
          <div ref={observerTarget} className="h-10" />
        )}

        {!hasMore && pokemons.length > 0 && filteredPokemons.length > 0 && (
          <div className="text-center py-8 text-gray-500">No more Pokemon to load</div>
        )}

        {filteredPokemons.length === 0 && pokemons.length > 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-red-500 text-xl font-semibold">Pokemon non trouvé</p>
          </div>
        )}

        {filteredPokemons.length === 0 && pokemons.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-red-500 text-lg">Pokemon non trouvé</p>
          </div>
        )}
      </div>
    </div>
  )
}
