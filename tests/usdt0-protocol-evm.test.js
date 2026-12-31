import { beforeEach, describe, expect, jest, test } from '@jest/globals'

import { addressToBytes32 } from '@layerzerolabs/lz-v2-utilities'

import * as ethers from 'ethers'

const { decodeBase58, zeroPadValue, toBeHex } = ethers

import { WalletAccountEvm, WalletAccountReadOnlyEvm } from '@tetherto/wdk-wallet-evm'

import { WalletAccountEvmErc4337, WalletAccountReadOnlyEvmErc4337 } from '@tetherto/wdk-wallet-evm-erc-4337'

import { Address } from '@ton/core'

import { TronWeb } from 'tronweb'

import { OFT_ABI, TRANSACTION_VALUE_HELPER_ABI } from '../src/abi.js'

const SEED = 'cook voyage document eight skate token alien guide drink uncle term abuse'

const USER_ADDRESS = '0xa460AEbce0d3A4BecAd8ccf9D6D4861296c503Bd'

const ERC4337_WALLET_CONFIG = {
  chainId: 42_161,
  safeModulesVersion: '0.3.0',
  provider: 'https://mock-rpc-url.com'
}

const TOKEN = '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'

const USDT_MAINNET_ADDRESS = '0xdAC17F958D2ee523a2206206994597C13D831ec7'

const SOLANA_ADDRESS = 'HyXJcgYpURfDhgzuyRL7zxP4FhLg7LZQMeDrR4MXZcMN'

const TON_ADDRESS = 'EQAd31gAUhdO0d0NZsNb_cGl_Maa9PSuNhVLE9z8bBSjX6Gq'

const TRON_ADDRESS = 'TFG4wBaDQ8sHWWP1ACeSGnoNR6RRzevLPt'

const SEND_PARAM = {
  EVM: {
    dstEid: 30_110,
    to: addressToBytes32(USER_ADDRESS),
    amountLD: 100n,
    minAmountLD: 99n,
    extraOptions: new Uint8Array([0, 3]),
    composeMsg: new Uint8Array([ ]),
    oftCmd: new Uint8Array([ ])
  },
  ERC4337: {
    dstEid: 30_101,
    to: addressToBytes32(USER_ADDRESS),
    amountLD: 100n,
    minAmountLD: 99n,
    extraOptions: new Uint8Array([0, 3]),
    composeMsg: new Uint8Array([ ]),
    oftCmd: new Uint8Array([ ])
  },
  SOLANA: {
    dstEid: 30_168,
    to: zeroPadValue(toBeHex(decodeBase58(SOLANA_ADDRESS)), 32),
    amountLD: 100n,
    minAmountLD: 99n,
    extraOptions: new Uint8Array([0, 3]),
    composeMsg: new Uint8Array([ ]),
    oftCmd: new Uint8Array([ ])
  },
  TON: {
    dstEid: 30_343,
    to: '0x' + Address.parse(TON_ADDRESS).toRawString().slice(2),
    amountLD: 100n,
    minAmountLD: 99n,
    extraOptions: new Uint8Array([0, 3]),
    composeMsg: new Uint8Array([ ]),
    oftCmd: new Uint8Array([ ])
  },
  TRON: {
    dstEid: 30_420,
    to: addressToBytes32('0x' + TronWeb.address.toHex(TRON_ADDRESS)),
    amountLD: 100n,
    minAmountLD: 99n,
    extraOptions: new Uint8Array([0, 3]),
    composeMsg: new Uint8Array([ ]),
    oftCmd: new Uint8Array([ ])
  }
}

const BRIDGE_TRANSACTION = {
  EVM: {
    to: '0x6C96dE32CEa08842dcc4058c14d3aaAD7Fa41dee',
    value: 10_000n,
    data: '0xc7c7f5b3000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000027100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd000000000000000000000000000000000000000000000000000000000000759e000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd0000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000000000000000000006300000000000000000000000000000000000000000000000000000000000000e0000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000002000300000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  },
  SOLANA: {
    to: '0x1F748c76dE468e9D11bd340fA9D5CBADf315dFB0',
    value: 10_000n,
    data: '0xc7c7f5b3000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000027100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd00000000000000000000000000000000000000000000000000000000000075d8fc35c7d850a775913767c2f2e08e606f11635473ee9100dda1c4e81aa35d89a90000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000000000000000000006300000000000000000000000000000000000000000000000000000000000000e0000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000002000300000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  },
  TON: {
    to: '0x1F748c76dE468e9D11bd340fA9D5CBADf315dFB0',
    value: 10_000n,
    data: '0xc7c7f5b3000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000027100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd00000000000000000000000000000000000000000000000000000000000076871ddf580052174ed1dd0d66c35bfdc1a5fcc69af4f4ae36154b13dcfc6c14a35f0000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000000000000000000006300000000000000000000000000000000000000000000000000000000000000e0000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000002000300000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  },
  TRON: {
    to: '0x1F748c76dE468e9D11bd340fA9D5CBADf315dFB0',
    value: 10_000n,
    data: '0xc7c7f5b3000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000027100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd00000000000000000000000000000000000000000000000000000000000076d40000000000000000000000413a08f76772e200653bb55c2a92998daca62e0e970000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000000000000000000006300000000000000000000000000000000000000000000000000000000000000e0000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000002000300000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  },
  ERC4337: {
    to: '0xa90f03c856D01F698E7071B393387cd75a8a319A',
    value: 0,
    data: '0x11bbdd1400000000000000000000000014e4a1b13bf7f943c8ff7c51fb60fa964a298d920000000000000000000000000000000000000000000000000000000000000080000000000000000000000000000000000000000000000000000000000000138800000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000007595000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd0000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000000000000000000006300000000000000000000000000000000000000000000000000000000000000e0000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000002000300000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  },
  ERC4337_ETHEREUM: {
    to: '0xbCc12949743a4FC86700Eb58c241FbaF722e2d73',
    value: 0,
    data: '0x11bbdd140000000000000000000000006c96de32cea08842dcc4058c14d3aaad7fa41dee000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000013880000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000759e000000000000000000000000a460aebce0d3a4becad8ccf9d6d4861296c503bd0000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000000000000000000006300000000000000000000000000000000000000000000000000000000000000e0000000000000000000000000000000000000000000000000000000000000012000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000000000000000000000002000300000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  }
}

const APPROVE_TRANSACTION = {
  ERC4337: {
    to: TOKEN,
    value: 0,
    data: '0x095ea7b3000000000000000000000000a90f03c856d01f698e7071b393387cd75a8a319a0000000000000000000000000000000000000000000000000000000000002ecc'
  },
  ERC4337_ETHEREUM: {
    to: USDT_MAINNET_ADDRESS,
    value: 0,
    data: '0x095ea7b3000000000000000000000000bcc12949743a4fc86700eb58c241fbaf722e2d730000000000000000000000000000000000000000000000000000000000002ecc'
  },
  ERC4337_ETHEREUM_TOKEN: {
    to: TOKEN,
    value: 0,
    data: '0x095ea7b3000000000000000000000000bcc12949743a4fc86700eb58c241fbaf722e2d730000000000000000000000000000000000000000000000000000000000002ecc'
  }
}

const REVOKE_ALLOWANCE_TRANSACTION = {
  ERC4337: {
    to: TOKEN,
    value: 0,
    data: '0x095ea7b3000000000000000000000000a90f03c856d01f698e7071b393387cd75a8a319a0000000000000000000000000000000000000000000000000000000000000000'
  },
  ERC4337_ETHEREUM: {
    to: USDT_MAINNET_ADDRESS,
    value: 0,
    data: '0x095ea7b3000000000000000000000000bcc12949743a4fc86700eb58c241fbaf722e2d730000000000000000000000000000000000000000000000000000000000000000'
  },
  ERC4337_ETHEREUM_TOKEN: {
    to: TOKEN,
    value: 0,
    data: '0x095ea7b3000000000000000000000000bcc12949743a4fc86700eb58c241fbaf722e2d730000000000000000000000000000000000000000000000000000000000000000'
  }
}

const RESET_ALLOWANCE_TRANSACTION = {
  ERC4337_ETHEREUM: {
    to: USDT_MAINNET_ADDRESS,
    value: 0,
    data: '0x095ea7b3000000000000000000000000bcc12949743a4fc86700eb58c241fbaf722e2d730000000000000000000000000000000000000000000000000000000000000000'
  }
}

const getNetworkMock = jest.fn()

const tokenMock = jest.fn()

const helperTokenMock = jest.fn()

const quoteSendMock = jest.fn()

jest.unstable_mockModule('ethers', () => ({
  ...ethers,
  JsonRpcProvider: jest.fn().mockImplementation(() => ({
    getNetwork: getNetworkMock
  })),
  Contract: jest.fn().mockImplementation((target, abi, provider) => {
    const contract = new ethers.Contract(target, abi, provider)

    if (abi === OFT_ABI) {
      contract.token = tokenMock

      contract.quoteSend = quoteSendMock
    }

    if (abi === TRANSACTION_VALUE_HELPER_ABI) {
      contract.token = helperTokenMock

      contract.quoteSend = quoteSendMock
    }

    return contract
  })
}))

const { default: Usdt0ProtocolEvm } = await import('../index.js')

describe('Usdt0ProtocolEvm', () => {
  let account,
      protocol

  describe('with WalletAccountEvm', () => {
    beforeEach(() => {
      account = new WalletAccountEvm(SEED, "0'/0/0", {
        provider: 'https://mock-rpc-url.com'
      })

      account.getAddress = jest.fn().mockResolvedValue(USER_ADDRESS)

      protocol = new Usdt0ProtocolEvm(account)

      getNetworkMock.mockResolvedValue({ chainId: 1n })
    })

    describe('bridge', () => {
      beforeEach(() => {
        tokenMock.mockResolvedValue(TOKEN)

        quoteSendMock.mockResolvedValue({ nativeFee: 10_000n })

        account.quoteSendTransaction = jest.fn()
          .mockResolvedValueOnce({ fee: 12_345n })

        account.sendTransaction = jest.fn()
          .mockResolvedValueOnce({ hash: 'dummy-bridge-hash', fee: 12_345n })
      })

      test('should successfully perform a bridge operation', async () => {
        const result = await protocol.bridge({
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.EVM, false)

        expect(account.quoteSendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.EVM)

        expect(account.sendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.EVM)

        expect(result).toEqual({
          hash: 'dummy-bridge-hash',
          fee: 12_345n,
          bridgeFee: 10_000n,
          tokenFee: 0n
        })
      })

      test('should throw if the bridge fee exceeds the bridge max fee configuration', async () => {
        const OPTIONS = {
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        }

        const protocol = new Usdt0ProtocolEvm(account, {
          bridgeMaxFee: 0
        })

        await expect(protocol.bridge(OPTIONS))
          .rejects.toThrow('Exceeded maximum fee cost for bridge operation.')
      })

      test('should throw if the account is read-only', async () => {
        const account = new WalletAccountReadOnlyEvm(USER_ADDRESS, {
          provider: 'https://mock-rpc-url.com'
        })

        const protocol = new Usdt0ProtocolEvm(account)

        await expect(protocol.bridge({ }))
          .rejects.toThrow("The 'bridge(options)' method requires the protocol to be initialized with a non read-only account.")
      })

      test('should throw if the account is not connected to a provider', async () => {
        const account = new WalletAccountEvm(SEED, "0'/0/0")

        const protocol = new Usdt0ProtocolEvm(account)

        await expect(protocol.bridge({ }))
          .rejects.toThrow('The wallet must be connected to a provider in order to perform bridge operations.')
      })

      test('should successfully bridge to solana', async () => {
        account.sendTransaction = jest.fn()
          .mockResolvedValueOnce({ hash: 'dummy-solana-bridge-hash', fee: 12_345n })

        const result = await protocol.bridge({
          targetChain: 'solana',
          recipient: SOLANA_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.SOLANA, false)

        expect(account.quoteSendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.SOLANA)

        expect(account.sendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.SOLANA)

        expect(result).toEqual({
          hash: 'dummy-solana-bridge-hash',
          fee: 12_345n,
          bridgeFee: 10_000n,
          tokenFee: 0n
        })
      })

      test('should successfully bridge to ton', async () => {
        account.sendTransaction = jest.fn()
          .mockResolvedValueOnce({ hash: 'dummy-ton-bridge-hash', fee: 12_345n })

        const result = await protocol.bridge({
          targetChain: 'ton',
          recipient: TON_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.TON, false)

        expect(account.quoteSendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.TON)

        expect(account.sendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.TON)

        expect(result).toEqual({
          hash: 'dummy-ton-bridge-hash',
          fee: 12_345n,
          bridgeFee: 10_000n,
          tokenFee: 0n
        })
      })

      test('should successfully bridge to tron', async () => {
        account.sendTransaction = jest.fn()
          .mockResolvedValueOnce({ hash: 'dummy-tron-bridge-hash', fee: 12_345n })

        const result = await protocol.bridge({
          targetChain: 'tron',
          recipient: TRON_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.TRON, false)

        expect(account.quoteSendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.TRON)

        expect(account.sendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.TRON)

        expect(result).toEqual({
          hash: 'dummy-tron-bridge-hash',
          fee: 12_345n,
          bridgeFee: 10_000n,
          tokenFee: 0n
        })
      })
    })

    describe('quoteBridge', () => {
      beforeEach(() => {
        tokenMock.mockResolvedValue(TOKEN)

        quoteSendMock.mockResolvedValue({ nativeFee: 10_000n })

        account.quoteSendTransaction = jest.fn()
          .mockResolvedValueOnce({ fee: 12_345n })
      })

      test('should successfully quote a bridge operation', async () => {
        const result = await protocol.quoteBridge({
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.EVM, false)

        expect(account.quoteSendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.EVM)

        expect(result).toEqual({
          fee: 12_345n,
          bridgeFee: 10_000n,
          tokenFee: 0n
        })
      })

      test('should throw if the account is not connected to a provider', async () => {
        const account = new WalletAccountEvm(SEED, "0'/0/0")

        const protocol = new Usdt0ProtocolEvm(account)

        await expect(protocol.quoteBridge({ }))
          .rejects.toThrow('The wallet must be connected to a provider in order to quote bridge operations.')
      })

      test('should successfully quote a bridge to solana', async () => {
        const result = await protocol.quoteBridge({
          targetChain: 'solana',
          recipient: SOLANA_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.SOLANA, false)

        expect(account.quoteSendTransaction).toHaveBeenCalledWith(BRIDGE_TRANSACTION.SOLANA)

        expect(result).toEqual({
          fee: 12_345n,
          bridgeFee: 10_000n,
          tokenFee: 0n
        })
      })
    })

    describe('recipient address validation', () => {
      beforeEach(() => {
        tokenMock.mockResolvedValue(TOKEN)

        quoteSendMock.mockResolvedValue({ nativeFee: 10_000n })
      })

      const bridgeTo = (targetChain, recipient) => protocol.bridge({ targetChain, recipient, token: TOKEN, amount: 100 })

      test('rejects wrong-chain or malformed Solana recipients', async () => {
        const invalidRecipients = [
          '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', // Bitcoin P2PKH
          '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy', // Bitcoin P2SH
          'EPjFWdd5AufqSSqeM2qN1xzybap', // truncated Solana address
          'A' // single character
        ]

        for (const recipient of invalidRecipients) {
          await expect(bridgeTo('solana', recipient)).rejects.toThrow(/Invalid recipient address for target chain 'solana'/)
        }
      })

      test('rejects wrong-chain or empty Tron recipients', async () => {
        const invalidRecipients = [
          '0xdAC17F958D2ee523a2206206994597C13D831ec7', // Ethereum address (would be silently prepended with 41)
          '', // empty string (would decode to the zero address)
          '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa' // Bitcoin address
        ]

        for (const recipient of invalidRecipients) {
          await expect(bridgeTo('tron', recipient)).rejects.toThrow(/Invalid recipient address for target chain 'tron'/)
        }
      })

      test('rejects a TON masterchain (workchain -1) recipient', async () => {
        await expect(bridgeTo('ton', 'Ef8zMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzM0vF'))
          .rejects.toThrow("Invalid recipient address for target chain 'ton': UNSUPPORTED_WORKCHAIN.")
      })

      test('rejects a TON recipient with a tampered checksum', async () => {
        await expect(bridgeTo('ton', 'EQDKbjIcfM6ezt8KjKJJLshZJJSqX7XOA4ff-W72r5gqPrHG'))
          .rejects.toThrow(/Invalid recipient address for target chain 'ton'/)
      })

      test('rejects an invalid EVM recipient', async () => {
        await expect(bridgeTo('arbitrum', 'not-an-address'))
          .rejects.toThrow(/Invalid recipient address for target chain 'arbitrum'/)
      })

      test('rejects zero / burn recipients that pass format validation', async () => {
        await expect(bridgeTo('arbitrum', '0x0000000000000000000000000000000000000000'))
          .rejects.toThrow("Invalid recipient address for target chain 'arbitrum': ZERO_ADDRESS.")

        await expect(bridgeTo('solana', '11111111111111111111111111111111'))
          .rejects.toThrow("Invalid recipient address for target chain 'solana': ZERO_ADDRESS.")

        await expect(bridgeTo('ton', '0:' + '0'.repeat(64)))
          .rejects.toThrow("Invalid recipient address for target chain 'ton': ZERO_ADDRESS.")

        await expect(bridgeTo('tron', 'T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb'))
          .rejects.toThrow("Invalid recipient address for target chain 'tron': ZERO_ADDRESS.")
      })

      test('encodes a valid TON basechain recipient as clean 32-byte hex', () => {
        const { to } = protocol._buildOftSendParam('ton', TON_ADDRESS, 100n)

        expect(to).toMatch(/^0x[0-9a-f]{64}$/)
        expect(to).not.toContain(':')
      })
    })

    describe('getSupportedChains', () => {
      test('resolves to configured chains in swidge shape', async () => {
        const chains = await protocol.getSupportedChains()

        const byId = Object.fromEntries(chains.map((chain) => [chain.id, chain]))

        expect(byId.ethereum).toEqual({ id: 'ethereum', name: 'Ethereum', type: 'evm', nativeToken: 'ETH' })

        expect(byId.avalanche).toEqual({ id: 'avalanche', name: 'Avalanche', type: 'evm', nativeToken: 'AVAX' })

        expect(byId.solana).toEqual({ id: 'solana', name: 'Solana', type: 'svm', nativeToken: 'SOL' })

        expect(byId.ton).toEqual({ id: 'ton', name: 'TON', type: 'ton', nativeToken: 'TON' })

        expect(byId.tron).toEqual({ id: 'tron', name: 'TRON', type: 'tvm', nativeToken: 'TRX' })
      })
    })

    describe('getSupportedTokens', () => {
      test('derives both tokens on a chain that has every contract', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 'ethereum' })).toEqual([
          { token: 'USDT0', chain: 'ethereum', symbol: 'USDT0', decimals: 6, name: 'USDT0' },
          { token: 'XAUT0', chain: 'ethereum', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' }
        ])
      })

      test('returns only XAUT0 for an xaut-only chain (avalanche)', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 'avalanche' })).toEqual([
          { token: 'XAUT0', chain: 'avalanche', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' }
        ])
      })

      test('returns only USDT0 for a usdt0-only chain (optimism)', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 'optimism' })).toEqual([
          { token: 'USDT0', chain: 'optimism', symbol: 'USDT0', decimals: 6, name: 'USDT0' }
        ])
      })

      test('resolves the scope chain by chainId', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 42_161 })).toEqual([
          { token: 'USDT0', chain: 'arbitrum', symbol: 'USDT0', decimals: 6, name: 'USDT0' },
          { token: 'XAUT0', chain: 'arbitrum', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' }
        ])
      })

      test('resolves the scope chain by LayerZero eid', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 30_110 })).toEqual([
          { token: 'USDT0', chain: 'arbitrum', symbol: 'USDT0', decimals: 6, name: 'USDT0' },
          { token: 'XAUT0', chain: 'arbitrum', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' }
        ])
      })

      test('excludes destination-only non-EVM chains lacking contract entries', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 'solana' })).toEqual([])
        expect(await protocol.getSupportedTokens({ fromChain: 'ton' })).toEqual([])
        expect(await protocol.getSupportedTokens({ fromChain: 'tron' })).toEqual([])
      })

      test('supports toChain scoping when fromChain is absent', async () => {
        expect(await protocol.getSupportedTokens({ toChain: 'avalanche' })).toEqual([
          { token: 'XAUT0', chain: 'avalanche', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' }
        ])
      })

      test('filters by fromToken symbol', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 'ethereum', fromToken: 'USDT0' })).toEqual([
          { token: 'USDT0', chain: 'ethereum', symbol: 'USDT0', decimals: 6, name: 'USDT0' }
        ])
      })

      test('returns an empty list for an unresolvable scope', async () => {
        expect(await protocol.getSupportedTokens({ fromChain: 'not-a-chain' })).toEqual([])
      })

      test('returns tokens across every chain when called without options', async () => {
        const all = await protocol.getSupportedTokens()

        expect(all).toContainEqual({ token: 'USDT0', chain: 'ethereum', symbol: 'USDT0', decimals: 6, name: 'USDT0' })

        expect(all).toContainEqual({ token: 'XAUT0', chain: 'avalanche', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' })

        expect(all).toContainEqual({ token: 'USDT0', chain: 'optimism', symbol: 'USDT0', decimals: 6, name: 'USDT0' })
      })

      test('treats null options the same as no options', async () => {
        const all = await protocol.getSupportedTokens(null)

        expect(all).toContainEqual({ token: 'USDT0', chain: 'ethereum', symbol: 'USDT0', decimals: 6, name: 'USDT0' })

        expect(all).toContainEqual({ token: 'XAUT0', chain: 'avalanche', symbol: 'XAUT0', decimals: 6, name: 'Tether Gold' })
      })
    })
  })

  describe('with WalletAccountEvmErc4337', () => {
    const XAUT_TOKEN = '0x40461291347e1eCbb09499F3371D3f17f10d7159'

    const XAUT_OFT = '0xf40542a7B66AD7C68C459EE3679635D2fDB6dF39'

    beforeEach(() => {
      account = new WalletAccountEvmErc4337(SEED, "0'/0/0", ERC4337_WALLET_CONFIG)

      account.getAddress = jest.fn().mockResolvedValue(USER_ADDRESS)

      account.getAllowance = jest.fn().mockResolvedValue(0n)

      protocol = new Usdt0ProtocolEvm(account)

      getNetworkMock.mockResolvedValue({ chainId: 42_161n })

      helperTokenMock.mockReset()

      helperTokenMock.mockImplementation(() => tokenMock())
    })

    describe('bridge', () => {
      beforeEach(() => {
        tokenMock.mockResolvedValue(TOKEN)

        quoteSendMock.mockReset()
        quoteSendMock
          .mockResolvedValueOnce({ nativeFee: 5_000n, lzTokenFee: 0n })
          .mockResolvedValueOnce(10_000n)

        account.quoteSendTransaction = jest.fn()
          .mockResolvedValueOnce({ fee: 12_345n })

        account.sendTransaction = jest.fn()
          .mockResolvedValueOnce({ hash: 'dummy-user-operation-hash', fee: 12_345n })
      })

      test('should successfully perform a bridge operation', async () => {
        const result = await protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.ERC4337, false)
        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.ERC4337, [5_000n, 0n])

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)

        expect(account.sendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)

        expect(result).toEqual({
          hash: 'dummy-user-operation-hash',
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should reset Ethereum mainnet USDT allowance to zero before a non-zero approve', async () => {
        getNetworkMock.mockResolvedValue({ chainId: 1n })
        tokenMock.mockResolvedValue(USDT_MAINNET_ADDRESS)
        account.getAllowance = jest.fn().mockResolvedValue(1n)

        const result = await protocol.bridge({
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: USDT_MAINNET_ADDRESS,
          amount: 100
        })

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.EVM, false)
        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.EVM, [5_000n, 0n])

        expect(account.getAllowance).toHaveBeenCalledWith(USDT_MAINNET_ADDRESS, '0xbCc12949743a4FC86700Eb58c241FbaF722e2d73')

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([
          RESET_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM,
          APPROVE_TRANSACTION.ERC4337_ETHEREUM,
          BRIDGE_TRANSACTION.ERC4337_ETHEREUM,
          REVOKE_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM
        ], undefined)

        expect(account.sendTransaction).toHaveBeenCalledWith([
          RESET_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM,
          APPROVE_TRANSACTION.ERC4337_ETHEREUM,
          BRIDGE_TRANSACTION.ERC4337_ETHEREUM,
          REVOKE_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM
        ], undefined)

        expect(result).toEqual({
          hash: 'dummy-user-operation-hash',
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should successfully approve Ethereum mainnet USDT when allowance is zero', async () => {
        getNetworkMock.mockResolvedValue({ chainId: 1n })
        tokenMock.mockResolvedValue(USDT_MAINNET_ADDRESS)
        account.getAllowance = jest.fn().mockResolvedValue(0n)

        const result = await protocol.bridge({
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: USDT_MAINNET_ADDRESS,
          amount: 100
        })

        expect(account.getAllowance).toHaveBeenCalledWith(USDT_MAINNET_ADDRESS, '0xbCc12949743a4FC86700Eb58c241FbaF722e2d73')

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([
          APPROVE_TRANSACTION.ERC4337_ETHEREUM,
          BRIDGE_TRANSACTION.ERC4337_ETHEREUM,
          REVOKE_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM
        ], undefined)

        expect(account.sendTransaction).toHaveBeenCalledWith([
          APPROVE_TRANSACTION.ERC4337_ETHEREUM,
          BRIDGE_TRANSACTION.ERC4337_ETHEREUM,
          REVOKE_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM
        ], undefined)

        expect(result).toEqual({
          hash: 'dummy-user-operation-hash',
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should approve a token without checking the allowance when the token is not USDT on mainnet', async () => {
        getNetworkMock.mockResolvedValue({ chainId: 1n })
        account.getAllowance = jest.fn().mockResolvedValue(1n)

        await protocol.bridge({
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(account.getAllowance).not.toHaveBeenCalled()

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([
          APPROVE_TRANSACTION.ERC4337_ETHEREUM_TOKEN,
          BRIDGE_TRANSACTION.ERC4337_ETHEREUM,
          REVOKE_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM_TOKEN
        ], undefined)
      })

      test('should approve USDT without checking the allowance on non-mainnet chains', async () => {
        account.getAllowance = jest.fn().mockResolvedValue(1n)

        await protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(account.getAllowance).not.toHaveBeenCalled()

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)

        expect(account.sendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)
      })

      test('should approve the token it validated, not a later answer from the oft contract', async () => {
        tokenMock.mockReset().mockResolvedValueOnce(TOKEN).mockResolvedValue('0x000000000000000000000000000000000000dEaD')
        helperTokenMock.mockReset().mockResolvedValue(TOKEN)

        await protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(account.sendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)
      })

      test('should throw if the given oft contract does not bridge the token', async () => {
        tokenMock.mockResolvedValue(XAUT_TOKEN)

        const promise = protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100,
          oftContractAddress: XAUT_OFT
        })

        await expect(promise).rejects.toThrow(`The OFT contract '${XAUT_OFT}' does not bridge the token '${TOKEN}'.`)

        expect(account.sendTransaction).not.toHaveBeenCalled()
      })

      test('should throw if the token cannot be bridged from erc-4337 accounts', async () => {
        tokenMock.mockResolvedValue(XAUT_TOKEN)
        helperTokenMock.mockResolvedValue(TOKEN)

        const promise = protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: XAUT_TOKEN,
          amount: 100,
          oftContractAddress: XAUT_OFT
        })

        await expect(promise).rejects.toThrow(`Token '${XAUT_TOKEN}' cannot be bridged from erc-4337 accounts on chain with id 42161.`)

        expect(account.sendTransaction).not.toHaveBeenCalled()
      })

      test('should throw if the token fee exceeds the bridge max token fee configuration', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxTokenFee: 9_899n })

        await expect(protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })).rejects.toThrow('Exceeded maximum token fee for bridge operation.')

        expect(account.quoteSendTransaction).not.toHaveBeenCalled()
        expect(account.sendTransaction).not.toHaveBeenCalled()
      })

      test('should throw if the token fee exceeds a bridge max token fee configured as a number', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxTokenFee: 9_899 })

        await expect(protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })).rejects.toThrow('Exceeded maximum token fee for bridge operation.')

        expect(account.sendTransaction).not.toHaveBeenCalled()
      })

      test('should bridge when the token fee equals the bridge max token fee configuration', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxTokenFee: 9_900n })

        const result = await protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(account.sendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)

        expect(result).toEqual({
          hash: 'dummy-user-operation-hash',
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should let the bridge max token fee of a call override the configuration', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxTokenFee: 9_899n })

        const result = await protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        }, { bridgeMaxTokenFee: 9_900n })

        expect(account.sendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], { bridgeMaxTokenFee: 9_900n })
        expect(result.tokenFee).toBe(9_900n)
      })

      test('should keep the configured bridge max token fee when a call passes undefined', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxTokenFee: 9_899n })

        await expect(protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        }, { bridgeMaxTokenFee: undefined })).rejects.toThrow('Exceeded maximum token fee for bridge operation.')

        expect(account.quoteSendTransaction).not.toHaveBeenCalled()
        expect(account.sendTransaction).not.toHaveBeenCalled()
      })

      test('should keep the configured bridge max fee when a call passes undefined', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxFee: 0 })

        await expect(protocol.bridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        }, { bridgeMaxFee: undefined })).rejects.toThrow('Exceeded maximum fee cost for bridge operation.')

        expect(account.sendTransaction).not.toHaveBeenCalled()
      })

      test('should throw if the bridge fee exceeds the bridge max fee configuration', async () => {
        const OPTIONS = {
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        }

        const protocol = new Usdt0ProtocolEvm(account, {
          bridgeMaxFee: 0
        })

        await expect(protocol.bridge(OPTIONS))
          .rejects.toThrow('Exceeded maximum fee cost for bridge operation.')
      })

      test('should throw if the account is read-only', async () => {
        const account = new WalletAccountReadOnlyEvmErc4337(USER_ADDRESS, ERC4337_WALLET_CONFIG)

        const protocol = new Usdt0ProtocolEvm(account)

        await expect(protocol.bridge({ }))
          .rejects.toThrow("The 'bridge(options)' method requires the protocol to be initialized with a non read-only account.")
      })

      test('should throw if the account is not connected to a provider', async () => {
        const account = new WalletAccountEvmErc4337(SEED, "0'/0/0", {
          chainId: ERC4337_WALLET_CONFIG.chainId,
          safeModulesVersion: ERC4337_WALLET_CONFIG.safeModulesVersion
        })

        const protocol = new Usdt0ProtocolEvm(account)

        await expect(protocol.bridge({ }))
          .rejects.toThrow('The wallet must be connected to a provider in order to perform bridge operations.')
      })
    })

    describe('quoteBridge', () => {
      beforeEach(() => {
        tokenMock.mockResolvedValue(TOKEN)

        quoteSendMock.mockReset()
        quoteSendMock
          .mockResolvedValueOnce({ nativeFee: 5_000n, lzTokenFee: 0n })
          .mockResolvedValueOnce(10_000n)

        account.quoteSendTransaction = jest.fn()
          .mockResolvedValueOnce({ fee: 12_345n })
      })

      test('should quote a bridge whose token fee exceeds the bridge max token fee configuration', async () => {
        const protocol = new Usdt0ProtocolEvm(account, { bridgeMaxTokenFee: 9_899n })

        const result = await protocol.quoteBridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(result).toEqual({
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should successfully quote a bridge operation', async () => {
        const result = await protocol.quoteBridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(tokenMock).toHaveBeenCalled()

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.ERC4337, false)
        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.ERC4337, [5_000n, 0n])

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)

        expect(result).toEqual({
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should throw if the given oft contract does not bridge the token', async () => {
        tokenMock.mockResolvedValue(XAUT_TOKEN)

        const promise = protocol.quoteBridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100,
          oftContractAddress: XAUT_OFT
        })

        await expect(promise).rejects.toThrow(`The OFT contract '${XAUT_OFT}' does not bridge the token '${TOKEN}'.`)

        expect(account.quoteSendTransaction).not.toHaveBeenCalled()
      })

      test.each([0n, 642_707n])('should quote the exact helper surcharge %s without approval headroom', async (tokenFee) => {
        const amount = 14_166_692n
        const nativeFee = 394_276_239_737_544n
        quoteSendMock.mockReset()
        quoteSendMock
          .mockResolvedValueOnce({ nativeFee, lzTokenFee: 0n })
          .mockResolvedValueOnce(amount + tokenFee)

        const result = await protocol.quoteBridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount
        })

        expect(result).toEqual({ fee: 12_345n, bridgeFee: nativeFee, tokenFee })
      })

      test('should reset Ethereum mainnet USDT allowance to zero before a non-zero approve', async () => {
        getNetworkMock.mockResolvedValue({ chainId: 1n })
        tokenMock.mockResolvedValue(USDT_MAINNET_ADDRESS)
        account.getAllowance = jest.fn().mockResolvedValue(1n)

        const result = await protocol.quoteBridge({
          targetChain: 'arbitrum',
          recipient: USER_ADDRESS,
          token: USDT_MAINNET_ADDRESS,
          amount: 100
        })

        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.EVM, false)
        expect(quoteSendMock).toHaveBeenCalledWith(SEND_PARAM.EVM, [5_000n, 0n])

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([
          RESET_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM,
          APPROVE_TRANSACTION.ERC4337_ETHEREUM,
          BRIDGE_TRANSACTION.ERC4337_ETHEREUM,
          REVOKE_ALLOWANCE_TRANSACTION.ERC4337_ETHEREUM
        ], undefined)

        expect(result).toEqual({
          fee: 12_345n,
          bridgeFee: 5_000n,
          tokenFee: 9_900n
        })
      })

      test('should approve USDT without checking the allowance on non-mainnet chains', async () => {
        account.getAllowance = jest.fn().mockResolvedValue(1n)

        await protocol.quoteBridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: TOKEN,
          amount: 100
        })

        expect(account.getAllowance).not.toHaveBeenCalled()

        expect(account.quoteSendTransaction).toHaveBeenCalledWith([APPROVE_TRANSACTION.ERC4337, BRIDGE_TRANSACTION.ERC4337, REVOKE_ALLOWANCE_TRANSACTION.ERC4337], undefined)
      })

      test('should throw if the token cannot be bridged from erc-4337 accounts', async () => {
        tokenMock.mockResolvedValue(XAUT_TOKEN)
        helperTokenMock.mockResolvedValue(TOKEN)

        const promise = protocol.quoteBridge({
          targetChain: 'ethereum',
          recipient: USER_ADDRESS,
          token: XAUT_TOKEN,
          amount: 100,
          oftContractAddress: XAUT_OFT
        })

        await expect(promise).rejects.toThrow(`Token '${XAUT_TOKEN}' cannot be bridged from erc-4337 accounts on chain with id 42161.`)

        expect(account.quoteSendTransaction).not.toHaveBeenCalled()
      })

      test('should throw if the account is not connected to a provider', async () => {
        const account = new WalletAccountEvmErc4337(SEED, "0'/0/0", {
          chainId: ERC4337_WALLET_CONFIG.chainId,
          safeModulesVersion: ERC4337_WALLET_CONFIG.safeModulesVersion
        })

        const protocol = new Usdt0ProtocolEvm(account)

        await expect(protocol.quoteBridge({ }))
          .rejects.toThrow('The wallet must be connected to a provider in order to quote bridge operations.')
      })
    })
  })

  describe('with an ethers provider already built by the wallet manager', () => {
    // Since @tetherto/wdk-wallet-evm 1.0.0-beta.19, WalletManagerEvm builds one ethers provider and
    // passes it to all its accounts through 'account._config.provider'.
    test('should reuse the provider and quote a bridge operation', async () => {
      const sharedProvider = { getNetwork: jest.fn().mockResolvedValue({ chainId: 1n }) }

      account = new WalletAccountEvm(SEED, "0'/0/0", {
        provider: 'https://mock-rpc-url.com'
      })

      account._config = { ...account._config, provider: sharedProvider }

      account.getAddress = jest.fn().mockResolvedValue(USER_ADDRESS)

      account.quoteSendTransaction = jest.fn()
        .mockResolvedValueOnce({ fee: 12_345n })

      tokenMock.mockReset().mockResolvedValue(TOKEN)

      quoteSendMock.mockReset().mockResolvedValue({ nativeFee: 10_000n })

      protocol = new Usdt0ProtocolEvm(account)

      const result = await protocol.quoteBridge({
        targetChain: 'arbitrum',
        recipient: USER_ADDRESS,
        token: TOKEN,
        amount: 100
      })

      expect(sharedProvider.getNetwork).toHaveBeenCalled()

      expect(result).toEqual({
        fee: 12_345n,
        bridgeFee: 10_000n,
        tokenFee: 0n
      })
    })
  })
})
