import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from './src/api';

function formatPrice(value) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState('');

  const carregarProdutos = useCallback(async () => {
    setErro('');
    try {
      setProdutos(await api.listarProdutos());
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarProdutos();
  }, [carregarProdutos]);

  async function salvarProduto() {
    const nomeLimpo = nome.trim();
    const precoLimpo = preco.trim().replace(',', '.');

    if (!nomeLimpo) {
      Alert.alert('Campo obrigatório', 'Informe o nome do produto.');
      return;
    }

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(precoLimpo) ||
      Number(precoLimpo) <= 0 ||
      Number(precoLimpo) > 99999999.99
    ) {
      Alert.alert('Preço inválido', 'Informe um preço maior que zero, com até duas casas decimais.');
      return;
    }

    setSalvando(true);
    setErro('');
    try {
      const novoProduto = await api.criarProduto({ nome: nomeLimpo, preco: precoLimpo });
      setProdutos((atuais) => [novoProduto, ...atuais]);
      setNome('');
      setPreco('');
      Keyboard.dismiss();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirProduto(produto) {
    setExcluindoId(produto.id);
    setErro('');
    try {
      await api.excluirProduto(produto.id);
      setProdutos((atuais) => atuais.filter((item) => item.id !== produto.id));
    } catch (error) {
      setErro(error.message);
    } finally {
      setExcluindoId(null);
    }
  }

  function confirmarExclusao(produto) {
    Alert.alert('Excluir produto', `Deseja excluir "${produto.nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => excluirProduto(produto) },
    ]);
  }

  function renderProduto({ item }) {
    const excluindo = excluindoId === item.id;

    return (
      <View style={styles.productCard}>
        <View style={styles.productDetails}>
          <Text style={styles.productName}>{item.nome}</Text>
          <Text style={styles.productPrice}>{formatPrice(item.preco)}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Excluir ${item.nome}`}
          disabled={excluindo}
          onPress={() => confirmarExclusao(item)}
          style={[styles.deleteButton, excluindo && styles.disabledButton]}
        >
          {excluindo ? (
            <ActivityIndicator color="#b42318" size="small" />
          ) : (
            <Text style={styles.deleteButtonText}>Excluir</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />
      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProduto}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.eyebrow}>CATÁLOGO</Text>
              <Text style={styles.title}>Seus produtos</Text>
              <Text style={styles.subtitle}>Cadastre e gerencie seus produtos em um só lugar.</Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Novo produto</Text>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                accessibilityLabel="Nome"
                value={nome}
                onChangeText={setNome}
                placeholder="Ex.: Cafe especial"
                placeholderTextColor="#8b95a5"
                style={styles.input}
                maxLength={200}
                returnKeyType="next"
              />
              <Text style={styles.label}>Preço</Text>
              <TextInput
                accessibilityLabel="Preço"
                value={preco}
                onChangeText={setPreco}
                placeholder="0,00"
                placeholderTextColor="#8b95a5"
                style={styles.input}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={salvarProduto}
              />
              <TouchableOpacity
                accessibilityRole="button"
                disabled={salvando}
                onPress={salvarProduto}
                style={[styles.saveButton, salvando && styles.disabledButton]}
              >
                {salvando ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.saveButtonText}>Salvar</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.listHeading}>
              <Text style={styles.sectionTitle}>Produtos cadastrados</Text>
              <Text style={styles.count}>{produtos.length}</Text>
            </View>
            {erro ? (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <Text style={styles.errorText}>{erro}</Text>
                <TouchableOpacity onPress={carregarProdutos}>
                  <Text style={styles.retryText}>Tentar novamente</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          carregando ? (
            <ActivityIndicator color="#2563eb" style={styles.emptyState} />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Nenhum produto ainda</Text>
              <Text style={styles.emptyText}>Use o formulario acima para cadastrar o primeiro.</Text>
            </View>
          )
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 22,
  },
  eyebrow: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  title: {
    color: '#172033',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#667085',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 26,
    shadowColor: '#1f2937',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  sectionTitle: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    color: '#344054',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderRadius: 11,
    borderWidth: 1,
    color: '#172033',
    fontSize: 16,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#2563eb',
    borderRadius: 11,
    justifyContent: 'center',
    marginTop: 20,
    minHeight: 48,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  listHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 13,
  },
  count: {
    backgroundColor: '#e8efff',
    borderRadius: 12,
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  productCard: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#e8edf4',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },
  productDetails: {
    flex: 1,
    marginRight: 12,
  },
  productName: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '700',
  },
  productPrice: {
    color: '#2563eb',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 5,
  },
  deleteButton: {
    alignItems: 'center',
    borderColor: '#f2c7c4',
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 38,
    minWidth: 76,
    paddingHorizontal: 10,
  },
  deleteButtonText: {
    color: '#b42318',
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  separator: {
    height: 10,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 34,
  },
  emptyTitle: {
    color: '#344054',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: '#667085',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: '#fff2f0',
    borderColor: '#fecdca',
    borderRadius: 11,
    borderWidth: 1,
    marginBottom: 14,
    padding: 12,
  },
  errorText: {
    color: '#b42318',
    fontSize: 14,
  },
  retryText: {
    color: '#b42318',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
});
