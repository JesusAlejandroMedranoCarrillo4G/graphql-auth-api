import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

// =========================================================================
// 1. EL CONTRATO SAGRADO (Schema Definition Language - SDL)
// =========================================================================
const typeDefs = `#graphql
  type Artefacto {
    id: ID!
    nombre: String!
    poder: Int!
    activo: Boolean
    clasificacion: String
    estabilidad: Float!
  }

  type Sensor {
    id: ID!
    ubicacion: String!
    nivelBateria: Int!
    activo: Boolean!
  }

  type Query {
    # Consultas de Artefacto
    obtenerArtefactos: [Artefacto!]!
    artefactoPorId(id: ID!): Artefacto
    artefactosActivos: [Artefacto!]!

    # Consultas de Sensor (Segunda Entidad - Prueba 3)
    obtenerSensores: [Sensor!]!
    sensorPorId(id: ID!): Sensor
  }
`;

// =========================================================================
// 2. EL ALMACÉN VOLÁTIL (Datos simulados en memoria RAM)
// =========================================================================
const inventarioMemoria = [
  { id: "1", nombre: "Cristal Oscuro de Cuarzo", poder: "MUCHO_PODER", activo: true, clasificacion: "Reliquia", estabilidad: 98.5 },
  { id: "2", nombre: "Bobina Magnética Prohibida", poder: "MUCHO_PODER", activo: false, clasificacion: "Arma", estabilidad: 45.0 },
  { id: "3", nombre: "Relicario de Cifrado Cuántico", poder: "MUCHO_PODER", activo: true, clasificacion: "Sensor", estabilidad: 89.2 },
  { id: "4", nombre: "Orbe de Silicio Ancestral", poder: "MUCHO_PODER", activo: true, clasificacion: "Reliquia", estabilidad: 99.1 },
  { id: "5", nombre: "Núcleo de Plasma Inestable", poder: "MUCHO_PODER", activo: false, clasificacion: "Arma", estabilidad: 12.4 }
];

const sensoresMemoria = [
  { id: "S-101", ubicacion: "Pasillo Norte", nivelBateria: 88, activo: true },
  { id: "S-102", ubicacion: "Bóveda Subterránea", nivelBateria: 15, activo: false },
  { id: "S-103", ubicacion: "Altar Principal", nivelBateria: 100, activo: true }
];

// =========================================================================
// 3. LOS CUSTODIOS DE LA LÓGICA (Mapa de Resolvers)
// =========================================================================
const resolvers = {
  Query: {
    // Resolvers de Artefacto
    obtenerArtefactos: () => {
      return inventarioMemoria;
    },
    artefactoPorId: (_parent, args) => {
      return inventarioMemoria.find(item => item.id === args.id);
    },
    // Prueba 2: Filtrado en RAM
    artefactosActivos: () => {
      return inventarioMemoria.filter(item => item.activo === true);
    },

    // Resolvers de Sensor (Prueba 3)
    obtenerSensores: () => {
      return sensoresMemoria;
    },
    sensorPorId: (_parent, args) => {
      return sensoresMemoria.find(item => item.id === args.id);
    }
  }
};

// =========================================================================
// 4. ENCENDIDO DEL ALTAR DE APOLO
// =========================================================================
const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 }
});

console.log(`[ALTAR ACTIVO] Servidor transmitiendo en: ${url}`);