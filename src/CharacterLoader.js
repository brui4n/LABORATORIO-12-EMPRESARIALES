// src/CharacterLoader.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Container,
  Card,
  Form,
  Spinner,
  InputGroup,
  Button,
  Row,
  Col,
} from "react-bootstrap";
import { Search } from "react-bootstrap-icons";

function CharacterLoader() {
  const [characters, setCharacters] = useState([]);
  const [filteredCharacters, setFilteredCharacters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [minMass, setMinMass] = useState("");
  const [maxMass, setMaxMass] = useState("");

  useEffect(() => {
    loadAllCharacters();
  }, []);

  // Carga TODAS las páginas de personajes
  const loadAllCharacters = async () => {
    setLoading(true);
    let allCharacters = [];
    let nextPage = "https://swapi.dev/api/people/";
    try {
      while (nextPage) {
        const response = await axios.get(nextPage);
        allCharacters = [...allCharacters, ...response.data.results];
        nextPage = response.data.next;
      }
      setCharacters(allCharacters);
      setFilteredCharacters(allCharacters);
    } catch (error) {
      console.error("Error al cargar personajes:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filtro dinámico 
  useEffect(() => {
    let results = characters.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (genderFilter !== "all") {
      results = results.filter((c) => c.gender === genderFilter);
    }

    if (minMass) {
      results = results.filter(
        (c) => !isNaN(c.mass) && parseFloat(c.mass) >= parseFloat(minMass)
      );
    }

    if (maxMass) {
      results = results.filter(
        (c) => !isNaN(c.mass) && parseFloat(c.mass) <= parseFloat(maxMass)
      );
    }

    setFilteredCharacters(results);
  }, [searchTerm, genderFilter, minMass, maxMass, characters]);

  return (
    <Container className="mt-5">
      <h1 className="text-center mb-4 text-primary title-glow">
        ✨ Personajes del Universo Star Wars ✨
      </h1>

      {/* Buscador y filtros */}
      <div className="search-container">
        <InputGroup className="shadow-lg input-glow mb-3">
          <InputGroup.Text>
            <Search />
          </InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Buscar personaje..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button
            variant="outline-warning"
            onClick={loadAllCharacters}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner size="sm" animation="border" /> Cargando...
              </>
            ) : (
              "Recargar"
            )}
          </Button>
        </InputGroup>
      </div>

      {/* Filtros adicionales */}
      <Row className="justify-content-center mb-5">
        <Col xs={12} sm={6} md={3} className="mb-3">
          <Form.Select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todos los géneros</option>
            <option value="male">Masculino</option>
            <option value="female">Femenino</option>
            <option value="n/a">Sin género</option>
          </Form.Select>
        </Col>
        <Col xs={6} sm={3} md={2} className="mb-3">
          <Form.Control
            type="number"
            placeholder="Peso mínimo"
            value={minMass}
            onChange={(e) => setMinMass(e.target.value)}
          />
        </Col>
        <Col xs={6} sm={3} md={2} className="mb-3">
          <Form.Control
            type="number"
            placeholder="Peso máximo"
            value={maxMass}
            onChange={(e) => setMaxMass(e.target.value)}
          />
        </Col>
      </Row>

      {/* Lista de personajes */}
      {loading ? (
        <div className="text-center mt-5">
          <Spinner animation="border" variant="warning" />
          <p className="mt-2">Cargando personajes...</p>
        </div>
      ) : (
        <div className="character-grid">
          {filteredCharacters.length > 0 ? (
            filteredCharacters.map((character, index) => (
              <Card key={index} className="character-card shadow-lg">
                <Card.Body>
                  <Card.Title className="text-center text-warning">
                    {character.name}
                  </Card.Title>
                  <Card.Text className="text-light">
                    <strong>Género:</strong> {character.gender} <br />
                    <strong>Peso:</strong> {character.mass} kg <br />
                    <strong>Altura:</strong> {character.height} cm <br />
                    <strong>Nacimiento:</strong> {character.birth_year}
                  </Card.Text>
                </Card.Body>
              </Card>
            ))
          ) : (
            <p className="text-center text-secondary w-100">
              No se encontraron personajes.
            </p>
          )}
        </div>
      )}
    </Container>
  );
}

export default CharacterLoader;
