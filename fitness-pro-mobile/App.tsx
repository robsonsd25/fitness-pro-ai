import { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Location from 'expo-location';
import MapView, { Polyline } from 'react-native-maps';

const API_URL = 'http://10.166.34.166:8080';

const mapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
  { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "color": "#757575" }] },
  { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road", "elementType": "geometry.fill", "stylers": [{ "color": "#2c2c2c" }] },
  { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#8a8a8a" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
];

type TipoAtividade = 'CORRIDA' | 'BICICLETA' | 'ESTEIRA';

export default function App() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [carregandoLogin, setCarregandoLogin] = useState(false);

  // Estados da atividade
  const [tipoAtividade, setTipoAtividade] = useState<TipoAtividade>('CORRIDA');
  const [localizacaoAtual, setLocalizacaoAtual] = useState<any>(null);
  const [rota, setRota] = useState<any[]>([]);
  const [correndo, setCorrendo] = useState(false);
  const [tempo, setTempo] = useState(0);

  // Distâncias
  const [distanciaGps, setDistanciaGps] = useState(0);
  const [distanciaManual, setDistanciaManual] = useState('');

  // Métricas
  const [velocidade, setVelocidade] = useState(0);
  const [precisaoGps, setPrecisaoGps] = useState<string>('--');

  const subscricaoRef = useRef<Location.LocationSubscription | null>(null);

  // Referência para controlar o mapa
  const mapRef = useRef<MapView>(null);

  // 1. Centralizar o mapa automaticamente ao abrir a tela (se logado)
  useEffect(() => {
    if (!token) return;

    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocalizacaoAtual(location.coords);
      }
    })();
  }, [token]);

  const fazerLogin = async () => {
    if (!email || !senha) {
      Alert.alert('Aviso', 'Preencha o e-mail e a senha.');
      return;
    }

    setCarregandoLogin(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      if (!response.ok) throw new Error('E-mail ou senha inválidos');

      const data = await response.json();
      await SecureStore.setItemAsync('token', data.token);
      setToken(data.token);
    } catch (error: any) {
      clearTimeout(timeoutId);
      Alert.alert('Erro de Conexão', 'Verifique a rede. Detalhe: ' + error.message);
    } finally {
      setCarregandoLogin(false);
    }
  };

  // Cronômetro
  useEffect(() => {
    let interval: any;
    if (correndo) {
      interval = setInterval(() => setTempo(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [correndo]);

  // A distância final depende do tipo de atividade
  const distanciaTotal = tipoAtividade === 'ESTEIRA' ? Number(distanciaManual) || 0 : distanciaGps;

  // Cálculos de Velocidade
  useEffect(() => {
    if (tempo > 0 && distanciaTotal > 0) {
      const v = distanciaTotal / (tempo / 3600);
      setVelocidade(v);
    } else {
      setVelocidade(0);
    }
  }, [tempo, distanciaTotal]);

  const getCalorias = () => {
    const minutos = tempo / 60;
    if (tipoAtividade === 'CORRIDA') return Math.round(minutos * 10);
    if (tipoAtividade === 'BICICLETA') return Math.round(minutos * 8);
    if (tipoAtividade === 'ESTEIRA') return Math.round(minutos * 7);
    return 0;
  };

  const calcularDistancia = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const iniciarAtividade = async () => {
    setCorrendo(true);
    setTempo(0);
    setDistanciaGps(0);
    setRota([]);

    if (tipoAtividade === 'ESTEIRA') {
      return;
    }

    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão Negada', 'Precisamos do GPS para rastrear seu percurso.');
      setCorrendo(false);
      return;
    }

    subscricaoRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 2000,
          distanceInterval: 3,
        },
        (novaLocalizacao: Location.LocationObject) => {
          const { latitude, longitude, accuracy } = novaLocalizacao.coords;

          if (accuracy) {
            if (accuracy < 10) setPrecisaoGps('Excelente');
            else if (accuracy < 25) setPrecisaoGps('Boa');
            else setPrecisaoGps('Fraca');
          }

          const novoPonto = { latitude, longitude };
          setLocalizacaoAtual(novaLocalizacao.coords);

          setRota((rotaAnterior) => {
            if (rotaAnterior.length > 0) {
              const ultimoPonto = rotaAnterior[rotaAnterior.length - 1];
              const dist = calcularDistancia(ultimoPonto.latitude, ultimoPonto.longitude, latitude, longitude);
              setDistanciaGps((d) => d + dist);
            }
            return [...rotaAnterior, novoPonto];
          });

          // 2. MÁGICA AQUI: O mapa segue o usuário automaticamente!
          if (mapRef.current) {
            mapRef.current.animateToRegion({
              latitude,
              longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }, 1000); // 1000ms = 1 segundo de animação suave
          }
        }
    );
  };

  const finalizarAtividade = async () => {
    setCorrendo(false);
    if (subscricaoRef.current) {
      subscricaoRef.current.remove();
    }

    // Se a distância for 0, não salva
    if (distanciaTotal <= 0.01) {
      Alert.alert("Aviso", "A distância foi muito curta para salvar.");
      return;
    }

    try {
      const tokenSalvo = await SecureStore.getItemAsync('token');

      const response = await fetch(`${API_URL}/api/corridas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenSalvo}`
        },
        body: JSON.stringify({
          tipoAtividade: tipoAtividade,
          distancia: distanciaTotal,
          tempoSegundos: tempo,
          pace: formatarPace(),
          calorias: getCalorias()
        })
      });

      if (response.ok) {
        Alert.alert("Sucesso!", "Sua atividade foi salva no histórico.");
      } else {
        Alert.alert("Erro", "Não foi possível salvar a atividade.");
      }
    } catch (error) {
      Alert.alert("Erro de Conexão", "Verifique sua rede.");
    }
  };

  const formatarTempo = (segundos: number) => {
    const h = Math.floor(segundos / 3600);
    const m = Math.floor((segundos % 3600) / 60);
    const s = segundos % 60;
    if (h > 0) return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatarPace = () => {
    if (distanciaTotal > 0.01 && tempo > 0) {
      const paceSegundos = tempo / distanciaTotal;
      const min = Math.floor(paceSegundos / 60);
      const seg = Math.floor(paceSegundos % 60);
      return `${min}'${seg < 10 ? '0' : ''}${seg}"`;
    }
    return `0'00"`;
  };

  if (!token) {
    return (
        <SafeAreaView style={styles.container}>
          <Text style={styles.title}>Fitness Pro Mobile</Text>
          <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
          />
          <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
          />
          <TouchableOpacity
              style={[styles.button, carregandoLogin && { opacity: 0.7 }]}
              onPress={fazerLogin}
              disabled={carregandoLogin}
          >
            {carregandoLogin ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>Entrar</Text>}
          </TouchableOpacity>
        </SafeAreaView>
    );
  }

  return (
      <SafeAreaView style={styles.containerCorrida}>

        {/* Seletor de Atividade */}
        {!correndo && (
            <View style={styles.tabContainer}>
              <TouchableOpacity style={[styles.tab, tipoAtividade === 'CORRIDA' && styles.tabActive]} onPress={() => setTipoAtividade('CORRIDA')}>
                <Text style={[styles.tabText, tipoAtividade === 'CORRIDA' && styles.tabTextActive]}>🏃 Corrida</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tab, tipoAtividade === 'BICICLETA' && styles.tabActive]} onPress={() => setTipoAtividade('BICICLETA')}>
                <Text style={[styles.tabText, tipoAtividade === 'BICICLETA' && styles.tabTextActive]}>🚴 Bike</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tab, tipoAtividade === 'ESTEIRA' && styles.tabActive]} onPress={() => setTipoAtividade('ESTEIRA')}>
                <Text style={[styles.tabText, tipoAtividade === 'ESTEIRA' && styles.tabTextActive]}>🏃 Esteira</Text>
              </TouchableOpacity>
            </View>
        )}

        {/* Cabeçalho de Identidade */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{tipoAtividade}</Text>
          {tipoAtividade !== 'ESTEIRA' ? (
              <View style={styles.gpsStatus}>
                <View style={[styles.gpsDot, { backgroundColor: precisaoGps === 'Excelente' ? '#34D399' : precisaoGps === 'Boa' ? '#FBBF24' : '#EF4444' }]} />
                <Text style={styles.gpsText}>GPS: {precisaoGps}</Text>
              </View>
          ) : (
              <View style={styles.gpsStatus}>
                <Text style={styles.gpsText}>Modo Indoor</Text>
              </View>
          )}
        </View>

        {/* Métrica Principal */}
        <View style={styles.mainMetricContainer}>
          <Text style={styles.mainMetricValue}>{distanciaTotal.toFixed(2)}</Text>
          <Text style={styles.mainMetricUnit}>QUILÔMETROS</Text>
        </View>

        {/* Grid de Métricas Secundárias */}
        <View style={styles.gridContainer}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Tempo</Text>
            <Text style={styles.metricValue}>{formatarTempo(tempo)}</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>{tipoAtividade === 'BICICLETA' ? 'Velocidade Média' : 'Pace Médio'}</Text>
            <Text style={styles.metricValue}>
              {tipoAtividade === 'BICICLETA'
                  ? `${velocidade.toFixed(1)} km/h`
                  : <>{formatarPace()}<Text style={styles.metricSmall}> /km</Text></>}
            </Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Velocidade Atual</Text>
            <Text style={styles.metricValue}>{velocidade.toFixed(1)}<Text style={styles.metricSmall}> km/h</Text></Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Calorias</Text>
            <Text style={styles.metricValue}>{getCalorias()}<Text style={styles.metricSmall}> kcal</Text></Text>
          </View>
        </View>

        {/* Mapa (Oculto para Esteira) */}
        {tipoAtividade !== 'ESTEIRA' ? (
            <View style={styles.mapContainer}>
              <MapView
                  ref={mapRef} // <-- REFERÊNCIA ADICIONADA AQUI
                  style={styles.map}
                  showsUserLocation={true}
                  showsMyLocationButton={true} // Mantém o botão caso o usuário queira voltar manualmente
                  customMapStyle={mapStyle}
                  initialRegion={{
                    latitude: localizacaoAtual?.latitude || -23.5505,
                    longitude: localizacaoAtual?.longitude || -46.6333,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
              >
                {rota.length > 1 && (
                    <Polyline coordinates={rota} strokeColor="#EAB308" strokeWidth={6} />
                )}
              </MapView>
            </View>
        ) : (
            <View style={styles.treadmillContainer}>
              <Text style={styles.treadmillText}>Digite a distância percorrida:</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                    style={styles.treadmillInput}
                    keyboardType="numeric"
                    placeholder="0.00"
                    placeholderTextColor="#6B7280"
                    value={distanciaManual}
                    onChangeText={setDistanciaManual}
                    editable={!correndo}
                />
                <Text style={styles.treadmillUnit}>km</Text>
              </View>
              {correndo && <Text style={{ color: '#9CA3AF', marginTop: 10, fontSize: 12 }}>Pare a atividade para alterar a distância.</Text>}
            </View>
        )}

        {/* Botão de Ação */}
        <View style={styles.buttonContainer}>
          {!correndo ? (
              <TouchableOpacity style={styles.startButton} onPress={iniciarAtividade} activeOpacity={0.8}>
                <Text style={styles.startButtonText}>INICIAR {tipoAtividade}</Text>
              </TouchableOpacity>
          ) : (
              <TouchableOpacity style={styles.stopButton} onPress={finalizarAtividade} activeOpacity={0.8}>
                <Text style={styles.startButtonText}>FINALIZAR</Text>
              </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // (Estilos mantidos exatamente iguais aos da mensagem anterior)
  container: { flex: 1, backgroundColor: '#0a0a0a', padding: 20, justifyContent: 'center' },
  title: { color: '#EAB308', fontSize: 28, fontWeight: '900', textAlign: 'center', marginBottom: 30, letterSpacing: 1 },
  input: { backgroundColor: '#181818', color: 'white', padding: 18, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  button: { backgroundColor: '#EAB308', padding: 18, borderRadius: 12, alignItems: 'center', minHeight: 60, justifyContent: 'center' },
  buttonText: { color: '#000', fontWeight: '900', fontSize: 18 },
  containerCorrida: { flex: 1, backgroundColor: '#0a0a0a', paddingHorizontal: 20 },
  tabContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, backgroundColor: '#181818', borderRadius: 12, padding: 5 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#EAB308' },
  tabText: { color: '#9CA3AF', fontWeight: 'bold', fontSize: 14 },
  tabTextActive: { color: '#000' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 15 },
  headerTitle: { color: '#EAB308', fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  gpsStatus: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#181818', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  gpsDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  gpsText: { color: '#9CA3AF', fontSize: 12, fontWeight: 'bold' },
  mainMetricContainer: { alignItems: 'center', marginBottom: 20 },
  mainMetricValue: { color: '#FFFFFF', fontSize: 80, fontWeight: '900', lineHeight: 90 },
  mainMetricUnit: { color: '#EAB308', fontSize: 14, fontWeight: 'bold', letterSpacing: 3 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  metricCard: { width: '48%', backgroundColor: '#181818', padding: 15, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#2a2a2a' },
  metricLabel: { color: '#6B7280', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 5 },
  metricValue: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
  metricSmall: { fontSize: 12, color: '#9CA3AF', fontWeight: 'normal' },
  mapContainer: { flex: 1, borderRadius: 25, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  map: { flex: 1 },
  treadmillContainer: { flex: 1, backgroundColor: '#181818', borderRadius: 25, marginBottom: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#333' },
  treadmillText: { color: '#9CA3AF', fontSize: 16, marginBottom: 20 },
  treadmillInput: { backgroundColor: '#0a0a0a', color: '#EAB308', fontSize: 60, fontWeight: '900', textAlign: 'center', borderRadius: 15, width: 200, padding: 10, borderWidth: 2, borderColor: '#EAB308' },
  treadmillUnit: { color: '#EAB308', fontSize: 24, fontWeight: 'bold', marginLeft: 15 },
  buttonContainer: { marginBottom: 20 },
  startButton: { backgroundColor: '#EAB308', padding: 22, borderRadius: 20, alignItems: 'center', shadowColor: '#EAB308', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  stopButton: { backgroundColor: '#EF4444', padding: 22, borderRadius: 20, alignItems: 'center', shadowColor: '#EF4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  startButtonText: { color: '#000', fontWeight: '900', fontSize: 18, letterSpacing: 1 },
});