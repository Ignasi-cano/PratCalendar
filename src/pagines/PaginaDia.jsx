import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  IconButton,
  Stack,
  Fab,
  Divider,
} from '@mui/material';
import {
  ArrowBack as IconaTornar,
  Add as IconaAfegir,
  CalendarToday as IconaData,
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import { ca } from 'date-fns/locale';
import BarraNavegacio from '../components/BarraNavegacio';
import FormulariNota from '../components/FormulariNota';
import LlistaNotes from '../components/LlistaNotes';
import ResumDia from '../components/ResumDia';
import Carregant from '../components/Carregant';
import { obtenirNotesDia, afegirNota, actualitzarNota, esborrarNota } from '../services/notesService';

const PaginaDia = ({ usuari, alTancarSessio }) => {
  const { data } = useParams();
  const navegar = useNavigate();
  const [dataSeleccionada, establirDataSeleccionada] = useState(null);
  const [notes, establirNotes] = useState([]);
  const [carregant, establirCarregant] = useState(false);
  const [mostrarFormulari, establirMostrarFormulari] = useState(false);
  const [notaEditar, establirNotaEditar] = useState(null);

  useEffect(() => {
    if (data) {
      try {
        const dataParsejada = parseISO(data);
        establirDataSeleccionada(dataParsejada);
        carregarNotes(data);
      } catch (error) {
        console.error('Error parsejant la data:', error);
        navegar('/calendari');
      }
    }
  }, [data, navegar]);

  const carregarNotes = async (dataStr) => {
    establirCarregant(true); // Mostra un spinner si en tens
    try {
      // Passem l'ID de l'usuari actual (del context d'Auth)
      const notesObtingudes = await obtenirNotesDia(usuari.id, dataStr);
      establirNotes(notesObtingudes);
    } catch (error) {
      console.error('Error carregant:', error);
    } finally {
      establirCarregant(false);
    }
  };

  const gestinarTornar = () => {
    navegar('/calendari');
  };

  const gestinarAfegirNota = () => {
    establirNotaEditar(null);
    establirMostrarFormulari(true);
  };

  const gestinarEditarNota = (nota) => {
    establirNotaEditar(nota);
    establirMostrarFormulari(true);
  };

  const gestinarEsborrarNota = async (idNota) => {
    try {
      await esborrarNota(usuari.id, idNota);
      establirNotes(notes.filter((n) => n.id !== idNota));
    } catch (error) {
      console.error('Error esborrant:', error);
    }
  };

  const gestinarDesarNota = async (notaDades) => {
    try {
      if (notaEditar) {
        await actualitzarNota(usuari.id, notaEditar.id, notaDades);
        // Actualitzem l'estat local per reflectir el canvi immediatament
        establirNotes(notes.map((n) => n.id === notaEditar.id ? { ...n, ...notaDades } : n));
      } else {
        const novaNota = await afegirNota(usuari.id, data, notaDades);
        establirNotes([novaNota, ...notes]);
      }
      establirMostrarFormulari(false);
      establirNotaEditar(null);
    } catch (error) {
      console.error('Error desant:', error);
    }
  };

  const gestinarTancarFormulari = () => {
    establirMostrarFormulari(false);
    establirNotaEditar(null);
  };

  if (!dataSeleccionada) {
    return <Carregant missatge="Carregant dia..." />;
  }

  const dataFormatada = format(dataSeleccionada, "d 'de' MMMM 'de' yyyy", {
    locale: ca,
  });
  const diaDeLaSetmana = format(dataSeleccionada, 'EEEE', { locale: ca });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <BarraNavegacio
        nomUsuari={usuari.nom}
        emailUsuari={usuari.email}
        avatarUrl={usuari.avatar}
        alTancarSessio={alTancarSessio}
      />

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
        {/* Capçalera de la vista diària */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 3 }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton
              onClick={gestinarTornar}
              aria-label="tornar al calendari"
              size="large"
            >
              <IconaTornar />
            </IconButton>
            <Box>
              <Typography variant="h4" component="h1" fontWeight={600}>
                {dataFormatada}
              </Typography>
              <Typography
                variant="subtitle1"
                color="text.secondary"
                sx={{ textTransform: 'capitalize' }}
              >
                {diaDeLaSetmana}
              </Typography>
            </Box>
          </Stack>
          <IconaData sx={{ fontSize: 48, color: 'primary.main', opacity: 0.3 }} />
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {carregant ? (
          <Carregant missatge="Carregant notes..." />
        ) : (
          <Box>
            {/* Resum del dia */}
            <ResumDia notes={notes} data={dataSeleccionada} />

            <Divider sx={{ my: 4 }} />

            {/* Llista de notes */}
            <LlistaNotes
              notes={notes}
              alEditar={gestinarEditarNota}
              alEsborrar={gestinarEsborrarNota}
            />
          </Box>
        )}

        {/* Botó flotant per afegir nota */}
        <Fab
          color="primary"
          aria-label="afegir nota"
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
          }}
          onClick={gestinarAfegirNota}
        >
          <IconaAfegir />
        </Fab>

        {/* Formulari de nota (modal) */}
        {mostrarFormulari && (
          <FormulariNota
            nota={notaEditar}
            obert={mostrarFormulari}
            alTancar={gestinarTancarFormulari}
            alDesar={gestinarDesarNota}
          />
        )}
      </Container>
    </Box>
  );
};

export default PaginaDia;
