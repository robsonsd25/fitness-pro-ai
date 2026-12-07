import { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Location from 'expo-location';
import MapView, { Polyline } from 'react-native-maps';

// ⚠️ CONFIRME SE ESTE AINDA É O SEU IP (use o comando ipconfig no cmd)
const API_URL = 'http://10.166.34.166:8080';

export default function App() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [carregandoLogin, setCarregandoLogin] = useState(false);

  // Estados da corrida
  const [localizacaoAtual, setLocalizacaoAtual] = useState<any>(null);
  const [rota, setRota] = useState<any[]>([]);
  const [correndo, setCorrendo] = useState(false);
  const [distancia, setDistancia] = useState(0);
  const [tempo, setTempo] = useState(0);
  const [pace, setPace] = useState('0:00');

  const subscricaoRef = useRef<Location.LocationSubscription | null>(null);

  const fazerLogin = async () => {
    if (!email || !senha) {
      Alert.alert('Aviso', 'Preencha o e-mail e a senha.');
      return;
    }

    setCarregandoLogin(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 segundos de limite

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
      if (error.name === 'AbortError') {
        Alert.alert('Tempo Esgotado', 'Não foi possível conectar ao servidor. Verifique se o Backend está rodando, se o IP está correto e se o Firewall está liberado.');
      } else {
        Alert.alert('Erro de Conexão', 'Detalhe: ' + error.message);
      }
    } finally {
      setCarregandoLogin(false);
    }
  };

  useEffect(() => {
    let interval: any;
    if (correndo) {
      interval = setInterval(() => setTempo(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [correndo]);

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

  const iniciarCorrida = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão Negada', 'Precisamos do GPS para rastrear sua corrida.');
      return;
    }

    setCorrendo(true);
    setRota([]);
    setDistancia(0);
    setTempo(0);

    subscricaoRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 2000,
          distanceInterval: 5,
        },
        (novaLocalizacao: Location.LocationObject) => {
          const { latitude, longitude } = novaLocalizacao.coords;
          const novoPonto = { latitude, longitude };

          setLocalizacaoAtual(novaLocalizacao.coords);
          setRota((rotaAnterior) => {
            if (rotaAnterior.length > 0) {
              const ultimoPonto = rotaAnterior[rotaAnterior.length - 1];
              const dist = calcularDistancia(ultimoPonto.latitude, ultimoPonto.longitude, latitude, longitude);
              setDistancia((d) => d + dist);
            }
            return [...rotaAnterior, novoPonto];
          });
        }
    );
  };

  const finalizarCorrida = () => {
    setCorrendo(false);
    if (subscricaoRef.current) {
      subscricaoRef.current.remove();
    }
  };

  const formatarTempo = (segundos: number) => {
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min}:${seg < 10 ? '0' : ''}${seg}`;
  };

  useEffect(() => {
    if (distancia > 0.01) {
      const paceSegundos = tempo / distancia;
      const min = Math.floor(paceSegundos / 60);
      const seg = Math.floor(paceSegundos % 60);
      setPace(`${min}:${seg < 10 ? '0' : ''}${seg}`);
    }
  }, [distancia, tempo]);

  // TELA DE LOGIN
  if (!token) {
    return (
        <View style={styles.container}>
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
            {carregandoLogin ? (
                <ActivityIndicator color="#000" />
            ) : (
                <Text style={styles.buttonText}>Entrar</Text>
            )}
          </TouchableOpacity>
        </View>
    );
  }

  // TELA DE CORRIDA (Após o Login)
  return (
      <View style={styles.containerCorrida}>
        <Text style={styles.title}>Corrida na Rua 🏃‍♂️</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Distância</Text>
            <Text style={styles.statValue}>{distancia.toFixed(2)} km</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Tempo</Text>
            <Text style={styles.statValue}>{formatarTempo(tempo)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Pace</Text>
            <Text style={styles.statValue}>{pace}</Text>
          </View>
        </View>

        <View style={styles.mapContainer}>
          <MapView
              style={styles.map}
              showsUserLocation={true}
              initialRegion={{
                latitude: localizacaoAtual?.latitude || -23.5505,
                longitude: localizacaoAtual?.longitude || -46.6333,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
          >
            {rota.length > 1 && (
                <Polyline coordinates={rota} strokeColor="#EAB308" strokeWidth={5} />
            )}
          </MapView>
        </View>

        <View style={styles.buttonContainer}>
          {!correndo ? (
              <TouchableOpacity style={styles.startButton} onPress={iniciarCorrida}>
                <Text style={styles.buttonText}>INICIAR CORRIDA</Text>
              </TouchableOpacity>
          ) : (
              <TouchableOpacity style={styles.stopButton} onPress={finalizarCorrida}>
                <Text style={styles.buttonText}>FINALIZAR</Text>
              </TouchableOpacity>
          )}
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a', padding: 20, justifyContent: 'center' },
  containerCorrida: { flex: 1, backgroundColor: '#0a0a0a', padding: 20, paddingTop: 50 },
  title: { color: '#EAB308', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  input: { backgroundColor: '#1f2937', color: 'white', padding: 15, borderRadius: 8, marginBottom: 15 },
  button: { backgroundColor: '#EAB308', padding: 15, borderRadius: 8, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { backgroundColor: '#181818', padding: 15, borderRadius: 12, flex: 1, marginHorizontal: 4, alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  statLabel: { color: '#9CA3AF', fontSize: 12, marginBottom: 5 },
  statValue: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  mapContainer: { flex: 1, borderRadius: 20, overflow: 'hidden', marginBottom: 20, borderWidth: 2, borderColor: '#333' },
  map: { flex: 1 },
  buttonContainer: { marginBottom: 20 },
  startButton: { backgroundColor: '#EAB308', padding: 20, borderRadius: 12, alignItems: 'center' },
  stopButton: { backgroundColor: '#EF4444', padding: 20, borderRadius: 12, alignItems: 'center' },
});