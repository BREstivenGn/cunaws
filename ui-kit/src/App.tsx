import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Button,
  Card,
  Badge,
  Navbar,
  HeroBanner,
  ProductScreenshotCard,
  VideoBlock,
  LavenderBand,
  DarkSection,
  EditorialHeadline,
  Box,
  Container,
  Stack,
  Grid,
  AppBar,
  BottomNavigation,
  Drawer,
  Tabs,
  Stepper,
  Breadcrumbs,
  TextField,
  ButtonGroup,
  ToggleButtonGroup,
  Checkbox,
  RadioGroup,
  Switch,
  Select,
  Autocomplete,
  Slider,
  Rating,
  Alert,
  Snackbar,
  Dialog,
  LinearProgress,
  CircularProgress,
  Skeleton,
  Table,
  List,
  NotificationBadge,
  Paper,
  Accordion,
  Chip,
  Avatar,
  ImageList,
  Tooltip,
  Portal,
  Fade,
  ClickAwayListener,
} from './components'

function CategoryHeader({ title }: { title: string }) {
  return (
    <div className="bg-lavender-wash px-500 py-300">
      <h2 className="mx-auto max-w-page font-display text-heading font-normal">{title}</h2>
    </div>
  )
}

function Section({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <section className="border-b border-fog-white py-500 last:border-b-0">
      <div className="mb-300">
        <p className="mb-100 text-caption tracking-wide text-muted-indigo uppercase">{label}</p>
        <h2 className="font-display text-heading-sm">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function App() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [portalVisible, setPortalVisible] = useState(false)
  const [fadeVisible, setFadeVisible] = useState(true)
  const [awayCount, setAwayCount] = useState(0)

  return (
    <>
      <Navbar />
      <HeroBanner />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="Button">
          <div className="flex flex-wrap items-start gap-200">
            <Button variant="primary">Get started</Button>
            <Button variant="secondary">Learn more</Button>
            <Button variant="ghost">See agenda</Button>
          </div>
        </Section>

        <Section label="Componente" title="Card Container">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-200">
            <Card title="Planificación">Organizá el trabajo del equipo en un tablero visual.</Card>
            <Card title="Seguimiento">Rastreá el progreso de cada iniciativa en tiempo real.</Card>
            <Card title="Reportes">Visualizá métricas clave sin salir del producto.</Card>
          </div>
        </Section>

        <Section label="Componente" title="Info Badge">
          <div className="flex flex-wrap items-start gap-200">
            <Badge variant="neutral">In progress</Badge>
            <Badge variant="brand">New</Badge>
          </div>
        </Section>
      </div>

      <EditorialHeadline />
      <LavenderBand />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="Product Screenshot Card">
          <ProductScreenshotCard />
        </Section>
        <Section label="Componente" title="Video Player Block">
          <VideoBlock />
        </Section>
      </div>

      <DarkSection />

      {/* ---------------- Navegación y Layout ---------------- */}
      <CategoryHeader title="Navegación y Layout" />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="App Bar">
          <AppBar
            title="Mi Proyecto"
            actions={
              <>
                <Button variant="ghost" className="border-white text-white">
                  Compartir
                </Button>
                <Button className="bg-taxicab-yellow text-midnight-navy">Publicar</Button>
              </>
            }
          />
        </Section>

        <Section label="Componente" title="Bottom Navigation">
          <BottomNavigation />
        </Section>

        <Section label="Componente" title="Drawer">
          <Button onClick={() => setDrawerOpen(true)}>Abrir drawer</Button>
          <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
            <h3 className="mb-200 font-display text-heading-sm">Menú</h3>
            <List
              items={[
                { primary: 'Inicio', icon: '⌂' },
                { primary: 'Proyectos', icon: '▦' },
                { primary: 'Configuración', icon: '⚙' },
              ]}
            />
          </Drawer>
        </Section>

        <Section label="Componente" title="Tabs">
          <Tabs
            tabs={[
              { label: 'Resumen', content: <p className="text-body text-muted-indigo">Vista general del proyecto.</p> },
              { label: 'Actividad', content: <p className="text-body text-muted-indigo">Últimos cambios del equipo.</p> },
              { label: 'Ajustes', content: <p className="text-body text-muted-indigo">Configuración del espacio.</p> },
            ]}
          />
        </Section>

        <Section label="Componente" title="Stepper">
          <Stepper steps={['Cuenta', 'Proyecto', 'Equipo', 'Listo']} activeStep={1} />
        </Section>

        <Section label="Componente" title="Breadcrumbs">
          <Breadcrumbs items={['Inicio', 'Proyectos', 'Tutorías P2P']} />
        </Section>

        <Section label="Componente" title="Container, Box, Stack, Grid">
          <Stack gap="200">
            <Box className="rounded-medium bg-surface-tinted px-150 py-100 text-ui-body-s text-atlassian-blue">
              Box — wrapper genérico
            </Box>
            <Stack direction="row" gap="100">
              <Chip label="Stack row" />
              <Chip label="gap-100" />
            </Stack>
            <Grid cols={3} gap="100">
              <div className="rounded-medium bg-fog-white py-150 text-center text-ui-body-s">1</div>
              <div className="rounded-medium bg-fog-white py-150 text-center text-ui-body-s">2</div>
              <div className="rounded-medium bg-fog-white py-150 text-center text-ui-body-s">3</div>
            </Grid>
          </Stack>
        </Section>
      </div>

      {/* ---------------- Inputs y Controles ---------------- */}
      <CategoryHeader title="Inputs y Controles de Formulario" />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="Text Field">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-200">
            <TextField label="Outlined" variant="outlined" placeholder="Nombre del proyecto" />
            <TextField label="Filled" variant="filled" placeholder="Nombre del proyecto" />
            <TextField label="Standard" variant="standard" placeholder="Nombre del proyecto" />
          </div>
        </Section>

        <Section label="Componente" title="Button Group">
          <ButtonGroup>
            <Button variant="ghost">Día</Button>
            <Button variant="ghost">Semana</Button>
            <Button variant="ghost">Mes</Button>
          </ButtonGroup>
        </Section>

        <Section label="Componente" title="Toggle Button">
          <ToggleButtonGroup options={['Lista', 'Tablero', 'Calendario']} />
        </Section>

        <Section label="Componente" title="Checkbox, Radio Group, Switch">
          <div className="flex flex-wrap gap-400">
            <Checkbox label="Notificarme por email" defaultChecked />
            <RadioGroup options={['Público', 'Privado']} />
            <Switch label="Modo oscuro" />
          </div>
        </Section>

        <Section label="Componente" title="Select">
          <Select label="Prioridad" options={['Baja', 'Media', 'Alta']} />
        </Section>

        <Section label="Componente" title="Autocomplete">
          <Autocomplete label="Asignar a" options={['Ana', 'Bruno', 'Carla', 'Diego', 'Elena']} />
        </Section>

        <Section label="Componente" title="Slider">
          <Slider label="Progreso" defaultValue={40} />
        </Section>

        <Section label="Componente" title="Rating">
          <Rating defaultValue={3} />
        </Section>
      </div>

      {/* ---------------- Retroalimentación y Datos ---------------- */}
      <CategoryHeader title="Retroalimentación y Datos" />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="Alert">
          <Stack gap="100">
            <Alert severity="info">Tu sesión se guarda automáticamente.</Alert>
            <Alert severity="success">Cambios publicados con éxito.</Alert>
            <Alert severity="warning">Tu plan vence en 3 días.</Alert>
            <Alert severity="error">No se pudo conectar con el servidor.</Alert>
          </Stack>
        </Section>

        <Section label="Componente" title="Snackbar">
          <Button onClick={() => setSnackbarOpen(true)}>Mostrar snackbar</Button>
          <Snackbar
            open={snackbarOpen}
            message="Tarea archivada"
            actionLabel="Deshacer"
            onAction={() => setSnackbarOpen(false)}
          />
        </Section>

        <Section label="Componente" title="Dialog">
          <Button onClick={() => setDialogOpen(true)}>Abrir dialog</Button>
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Eliminar proyecto"
            actions={
              <>
                <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setDialogOpen(false)}>Eliminar</Button>
              </>
            }
          >
            Esta acción no se puede deshacer. ¿Confirmás que querés eliminar el proyecto?
          </Dialog>
        </Section>

        <Section label="Componente" title="Progress">
          <div className="flex items-center gap-400">
            <div className="w-full max-w-[240px]">
              <LinearProgress value={65} />
            </div>
            <CircularProgress value={65} />
          </div>
        </Section>

        <Section label="Componente" title="Skeleton">
          <Stack gap="100">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="rectangular" height="120px" />
          </Stack>
        </Section>

        <Section label="Componente" title="Table">
          <Table
            columns={['Tutor', 'Materia', 'Estado']}
            rows={[
              ['Ana Pérez', 'Cálculo I', 'Activo'],
              ['Bruno Díaz', 'Física II', 'Pendiente'],
              ['Carla Ruiz', 'Programación', 'Activo'],
            ]}
          />
        </Section>

        <Section label="Componente" title="List">
          <List
            items={[
              { primary: 'Sesión con Ana', secondary: 'Hoy, 16:00', icon: '◷' },
              { primary: 'Pago recibido', secondary: 'Ayer', icon: '$' },
              { primary: 'Nueva reseña', secondary: 'Hace 2 días', icon: '★' },
            ]}
          />
        </Section>

        <Section label="Componente" title="Badge (notificación)">
          <div className="flex gap-300">
            <NotificationBadge count={3}>
              <Avatar initials="AP" />
            </NotificationBadge>
            <NotificationBadge count={12}>
              <Chip label="Mensajes" />
            </NotificationBadge>
          </div>
        </Section>
      </div>

      {/* ---------------- Superficie y Contenido ---------------- */}
      <CategoryHeader title="Componentes de Superficie y Contenido" />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="Paper">
          <Paper>
            <p className="text-body text-muted-indigo">Superficie elevada genérica, sin estructura de Card.</p>
          </Paper>
        </Section>

        <Section label="Componente" title="Accordion">
          <Accordion
            items={[
              { title: '¿Cómo funciona el matching?', content: 'El algoritmo empareja estudiante y tutor según materia y disponibilidad.' },
              { title: '¿Cómo se paga una sesión?', content: 'El pago se simula al finalizar cada sesión confirmada.' },
              { title: '¿Cómo se calcula la reputación?', content: 'Ambas partes se califican mutuamente después de cada sesión.' },
            ]}
          />
        </Section>

        <Section label="Componente" title="Chip">
          <div className="flex flex-wrap gap-100">
            <Chip label="React" />
            <Chip label="TypeScript" onDelete={() => {}} />
            <Chip label="Tailwind" onDelete={() => {}} />
          </div>
        </Section>

        <Section label="Componente" title="Avatar">
          <div className="flex items-center gap-100">
            <Avatar initials="AP" size="sm" />
            <Avatar initials="BD" size="md" />
            <Avatar initials="CR" size="lg" />
          </div>
        </Section>

        <Section label="Componente" title="Image List">
          <ImageList count={6} />
        </Section>

        <Section label="Componente" title="Tooltip">
          <Tooltip label="Editar tarea">
            <Button variant="ghost">Hover acá</Button>
          </Tooltip>
        </Section>
      </div>

      {/* ---------------- Utilidades ---------------- */}
      <CategoryHeader title="Utilidades y Otros" />

      <div className="mx-auto max-w-page px-300">
        <Section label="Componente" title="Portal">
          <Button onClick={() => setPortalVisible(true)}>Renderizar en document.body</Button>
          {portalVisible && (
            <Portal>
              <div className="fixed right-200 bottom-200 z-50 rounded-medium bg-midnight-navy px-200 py-150 text-white shadow-overlay">
                Renderizado vía Portal
                <button className="ml-150 text-taxicab-yellow" onClick={() => setPortalVisible(false)}>
                  Cerrar
                </button>
              </div>
            </Portal>
          )}
        </Section>

        <Section label="Componente" title="Transitions (Fade)">
          <Button variant="ghost" onClick={() => setFadeVisible((v) => !v)}>
            Toggle fade
          </Button>
          <Fade show={fadeVisible}>
            <p className="mt-150 text-body text-muted-indigo">Este texto aparece y desaparece con fade.</p>
          </Fade>
        </Section>

        <Section label="Componente" title="CssBaseline">
          <p className="text-body text-muted-indigo">
            Ya aplicado globalmente en <code>main.tsx</code> — reset consistente entre navegadores.
          </p>
        </Section>

        <Section label="Componente" title="Click-Away Listener">
          <ClickAwayListener onClickAway={() => setAwayCount((c) => c + 1)}>
            <div className="inline-block rounded-medium border border-carbon-edge px-200 py-150 text-ui-body-m text-midnight-navy">
              Hacé click afuera de esta caja — clicks detectados: {awayCount}
            </div>
          </ClickAwayListener>
        </Section>
      </div>

      <Container className="py-400">
        <p className="text-center text-caption text-muted-indigo">ui-kit — banco de componentes</p>
      </Container>
    </>
  )
}

export default App
