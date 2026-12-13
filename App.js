// Prova - Cadastro de Produtos (React Native + Expo + Neon)
// Autor: Ryan da Silva

import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { excluirProduto, listarProdutos, salvarProduto } from './db';

function converterPreco(texto) {
  let limpo = texto.trim().replace(/\s/g, '');
  if (limpo.includes(',') && limpo.includes('.')) {
    limpo = limpo.replace(/\./g, '').replace(',', '.');
  } else {
    limpo = limpo.replace(',', '.');
  }

  const valor = Number(limpo);
  if (!Number.isFinite(valor) || valor <= 0 || valor > 99999999.99) {
    return null;
  }

  return Number(valor.toFixed(2));
}

function formatarPreco(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return 'R$ 0,00';
  }
  return `R$ ${numero.toFixed(2).replace('.', ',')}`;
}

function TelaProdutos() {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState('');

  async function carregarProdutos() {
    setCarregando(true);
    setErro('');
    try {
      const lista = await listarProdutos();
      setProdutos(lista);
    } catch (e) {
      setErro('Nao foi possivel carregar os produtos.');
      console.error('Erro ao listar produtos:', e);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  async function handleSalvar() {
    const nomeLimpo = nome.trim();
    const precoNumerico = converterPreco(preco);

    if (!nomeLimpo) {
      setErro('Informe o nome do produto.');
      return;
    }

    if (precoNumerico === null) {
      setErro('Informe um preco valido maior que zero.');
      return;
    }

    setErro('');
    setSalvando(true);
    Keyboard.dismiss();

    try {
      const novoProduto = await salvarProduto(nomeLimpo, precoNumerico);
      setProdutos((listaAtual) => [novoProduto, ...listaAtual]);
      setNome('');
      setPreco('');
    } catch (e) {
      setErro('Erro ao salvar produto no banco.');
      Alert.alert('Erro', 'Nao foi possivel salvar o produto.');
      console.error('Erro ao salvar produto:', e);
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir(id) {
    setExcluindoId(id);
    setErro('');
    try {
      await excluirProduto(id);
      setProdutos((listaAtual) => listaAtual.filter((item) => item.id !== id));
    } catch (e) {
      setErro('Erro ao excluir produto.');
      Alert.alert('Erro', 'Nao foi possivel excluir o produto.');
      console.error('Erro ao excluir produto:', e);
    } finally {
      setExcluindoId(null);
    }
  }

  function renderItem({ item }) {
    const removendo = excluindoId === item.id;

    return (
      <View style={styles.itemCard}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemNome}>{item.nome}</Text>
          <Text style={styles.itemPreco}>{formatarPreco(item.preco)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.botaoExcluir, removendo && styles.botaoDesabilitado]}
          onPress={() => handleExcluir(item.id)}
          disabled={removendo}
        >
          {removendo ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.textoBotaoExcluir}>Excluir</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <Text style={styles.titulo}>Cadastro de Produtos</Text>

        <View style={styles.formulario}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Teclado"
            value={nome}
            onChangeText={setNome}
            editable={!salvando}
          />

          <Text style={styles.label}>Preço</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 99.90"
            value={preco}
            onChangeText={setPreco}
            keyboardType="decimal-pad"
            editable={!salvando}
          />

          {erro ? <Text style={styles.textoErro}>{erro}</Text> : null}

          <TouchableOpacity
            style={[styles.botaoSalvar, salvando && styles.botaoDesabilitado]}
            onPress={handleSalvar}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.textoBotaoSalvar}>Salvar</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitulo}>Produtos salvos</Text>

        {carregando && produtos.length === 0 ? (
          <View style={styles.centralizado}>
            <ActivityIndicator size="large" color="#2563eb" />
          </View>
        ) : (
          <FlatList
            data={produtos}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            refreshing={carregando}
            onRefresh={carregarProdutos}
            contentContainerStyle={
              produtos.length === 0 ? styles.listaVaziaContainer : styles.listaConteudo
            }
            ListEmptyComponent={
              <Text style={styles.textoVazio}>Nenhum produto cadastrado.</Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TelaProdutos />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  formulario: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
    marginBottom: 12,
  },
  textoErro: {
    color: '#dc2626',
    fontSize: 13,
    marginBottom: 10,
  },
  botaoSalvar: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotaoSalvar: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 10,
  },
  centralizado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listaConteudo: {
    paddingBottom: 24,
  },
  listaVaziaContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoVazio: {
    color: '#6b7280',
    fontSize: 14,
  },
  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  itemPreco: {
    fontSize: 14,
    color: '#4b5563',
  },
  botaoExcluir: {
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 74,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotaoExcluir: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  botaoDesabilitado: {
    opacity: 0.65,
  },
});
