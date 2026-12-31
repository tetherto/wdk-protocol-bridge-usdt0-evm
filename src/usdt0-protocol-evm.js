// Copyright 2024 Tether Operations Limited
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

'use strict'

import { BridgeProtocol } from '@tetherto/wdk-wallet/protocols'
import { WalletAccountEvmErc4337, WalletAccountReadOnlyEvmErc4337 } from '@tetherto/wdk-wallet-evm-erc-4337'
import { validateEVMAddress, validateSolanaAddress, validateTonAddress, validateTronAddress } from '@tetherto/wdk-utils'

import { addressToBytes32, Options } from '@layerzerolabs/lz-v2-utilities'
import { JsonRpcProvider, BrowserProvider, Contract, getBytes, decodeBase58, zeroPadValue, toBeHex } from 'ethers'
import { Address } from '@ton/core'
import { TronWeb } from 'tronweb'

import { ERC20_ABI, OFT_ABI, TRANSACTION_VALUE_HELPER_ABI } from './abi.js'
import { FEE_TOLERANCE, APPROVE_FEE_TOLERANCE, BLOCKCHAINS, TOKENS } from './config.js'

/** @typedef {import('@tetherto/wdk-wallet/protocols').BridgeProtocolConfig} BridgeProtocolConfig */
/** @typedef {import('@tetherto/wdk-wallet/protocols').BridgeResult} BridgeResult */

/**
 * The usdt0-specific fields of a bridge's result, on top of the WDK {@link BridgeResult}.
 *
 * @typedef {Object} Usdt0BridgeResultExtras
 * @property {bigint} tokenFee - The transaction value helper's surcharge on top of the bridged amount, in the token's base
 *   units (0 for standard accounts).
 */

/**
 * The usdt0-specific options of the bridge protocol's configuration, on top of the WDK {@link BridgeProtocolConfig}.
 *
 * @typedef {Object} Usdt0BridgeProtocolConfigExtras
 * @property {number | bigint} [bridgeMaxTokenFee] - The maximum token fee for bridge operations from erc-4337 accounts, in the
 *   bridged token's base units: the transaction value helper's surcharge on top of the bridged amount (see 'tokenFee').
 */

/**
 * The full configuration of the usdt0 bridge protocol.
 *
 * @typedef {BridgeProtocolConfig & Usdt0BridgeProtocolConfigExtras} Usdt0BridgeProtocolConfig
 */

/**
 * The full result of {@link Usdt0ProtocolEvm#bridge}.
 *
 * @typedef {BridgeResult & Usdt0BridgeResultExtras} Usdt0BridgeResult
 */

/** @typedef {import('@tetherto/wdk-wallet').IWalletAccount} IWalletAccount */
/** @typedef {import('@tetherto/wdk-wallet').IWalletAccountReadOnly} IWalletAccountReadOnly */

/** @typedef {import('@tetherto/wdk-wallet-evm-erc-4337').EvmErc4337WalletPaymasterTokenConfig} EvmErc4337WalletPaymasterTokenConfig */
/** @typedef {import('@tetherto/wdk-wallet-evm-erc-4337').EvmErc4337WalletSponsorshipPolicyConfig} EvmErc4337WalletSponsorshipPolicyConfig */
/** @typedef {import('@tetherto/wdk-wallet-evm-erc-4337').EvmErc4337WalletNativeCoinsConfig} EvmErc4337WalletNativeCoinsConfig */

/**
 * A chain supported by the protocol, in the canonical WDK swidge shape.
 *
 * Mirrors `SwidgeSupportedChain` from `@tetherto/wdk-wallet/protocols`; declared locally until the swidge migration.
 *
 * @typedef {Object} SwidgeSupportedChain
 * @property {string | number} id - The provider-specific chain identifier.
 * @property {string} name - The human-readable chain name.
 * @property {string} type - The chain or virtual machine type (e.g., 'evm', 'svm', 'ton', 'tvm').
 * @property {string} nativeToken - The symbol of the chain's native token.
 */

/**
 * A token supported by the protocol, in the canonical WDK swidge shape.
 *
 * Mirrors `SwidgeSupportedToken` from `@tetherto/wdk-wallet/protocols`; declared locally until the swidge migration.
 *
 * @typedef {Object} SwidgeSupportedToken
 * @property {string} token - The provider-specific token identifier to use in operations.
 * @property {string | number} chain - The chain on which the token is available.
 * @property {string} symbol - The token symbol.
 * @property {number} decimals - The number of decimal places for the token's base unit.
 * @property {string} [address] - The token contract address, if applicable.
 * @property {string} [name] - The token's full name.
 */

/**
 * Optional filters for chain- or route-scoped token discovery.
 *
 * Mirrors `SwidgeSupportedTokensOptions` from `@tetherto/wdk-wallet/protocols`; declared locally until the swidge migration.
 *
 * @typedef {Object} SwidgeSupportedTokensOptions
 * @property {string | number} [fromChain] - The optional source chain for route-scoped discovery.
 * @property {string} [fromToken] - The optional source token for route-scoped discovery.
 * @property {string | number} [toChain] - The optional destination chain for route-scoped discovery.
 */

/**
 * @typedef {object} BridgeOptions
 * @property {string} targetChain - The identifier of the destination blockchain (e.g., "arbitrum").
 * @property {string} recipient - The address of the recipient.
 * @property {string} token - The address of the token to bridge.
 * @property {number | bigint} amount - The amount of tokens to bridge to the destination chain (in base unit).
 * @property {string} [oftContractAddress] - Custom OFT contract address to use instead of auto-resolving from the source chain.
 * @property {number} [dstEid] - Custom LayerZero destination endpoint ID to override the default for the target chain.
 */

const USDT_MAINNET_ADDRESS = '0xdAC17F958D2ee523a2206206994597C13D831ec7'

export default class Usdt0ProtocolEvm extends BridgeProtocol {
  /**
   * Creates a new read-only interface to the usdt0 protocol for evm blockchains.
   *
   * @overload
   * @param {IWalletAccountReadOnly} account - The wallet account to use to interact with the protocol.
   * @param {Usdt0BridgeProtocolConfig} [config] - The bridge protocol configuration.
   */

  /**
   * Creates a new interface to the usdt0 protocol for evm blockchains.
   *
   * @overload
   * @param {IWalletAccount} account - The wallet account to use to interact with the protocol.
   * @param {Usdt0BridgeProtocolConfig} [config] - The bridge protocol configuration.
   */
  constructor (account, config = {}) {
    super(account, config)

    /** @private */
    this._chainId = undefined

    if (account._config.provider) {
      const { provider } = account._config

      // Since @tetherto/wdk-wallet-evm 1.0.0-beta.19, the wallet manager passes its accounts an
      // already-built ethers provider, which can't be wrapped in a BrowserProvider: reuse it as is.
      /** @private */
      this._provider = typeof provider === 'string'
        ? new JsonRpcProvider(provider)
        : typeof provider.getNetwork === 'function'
          ? provider
          : new BrowserProvider(provider)
    }
  }

  /**
   * Bridges a token to a different blockchain.
   *
   * Standard (non erc-4337) accounts must approve the tokens to the usdt0 protocol via the account's `approve` method,
   * unless already approved. Erc-4337 accounts bundle the approval automatically, so no prior approval is needed, and
   * reset the allowance to zero after the bridge, so none is left behind.
   *
   * @param {BridgeOptions} options - The bridge's options. Optionally pass 'oftContractAddress' to use a custom OFT contract address instead of the auto-resolved one, and/or 'dstEid' to
   *   override the destination endpoint id.
   * @param {Partial<EvmErc4337WalletPaymasterTokenConfig | EvmErc4337WalletSponsorshipPolicyConfig | EvmErc4337WalletNativeCoinsConfig> & Pick<Usdt0BridgeProtocolConfig, 'bridgeMaxFee' | 'bridgeMaxTokenFee'>} [config] - If
   *   the protocol has been initialized with an erc-4337 wallet account, it can be used to override its configuration options along with the 'bridgeMaxFee' and
   *   'bridgeMaxTokenFee' options.
   * @returns {Promise<Usdt0BridgeResult>} The bridge's result.
   * @throws {Error} If the protocol has been initialized with an erc-4337 wallet account and the token cannot be bridged from it on the source chain.
   * @throws {Error} If the protocol has been initialized with an erc-4337 wallet account and the given 'oftContractAddress' does not bridge the token.
   * @throws {Error} If the protocol has been initialized with an erc-4337 wallet account and the token fee exceeds the 'bridgeMaxTokenFee' option.
   */
  async bridge (options, config) {
    if (typeof this._account.sendTransaction !== 'function') {
      throw new Error("The 'bridge(options)' method requires the protocol to be initialized with a non read-only account.")
    }

    if (!this._provider) {
      throw new Error('The wallet must be connected to a provider in order to perform bridge operations.')
    }

    const { oftTx, approveTx, resetTx, revokeTx, bridgeFee, tokenFee } = await this._getBridgeTransactions({ ...options, amount: BigInt(options.amount) })

    if (this._account instanceof WalletAccountEvmErc4337) {
      const bridgeMaxFee = config?.bridgeMaxFee ?? this._config.bridgeMaxFee
      const bridgeMaxTokenFee = config?.bridgeMaxTokenFee ?? this._config.bridgeMaxTokenFee

      if (bridgeMaxTokenFee !== undefined && tokenFee > BigInt(bridgeMaxTokenFee)) {
        throw new Error('Exceeded maximum token fee for bridge operation.')
      }

      const txs = resetTx ? [resetTx, approveTx, oftTx, revokeTx] : [approveTx, oftTx, revokeTx]

      const { fee } = await this._account.quoteSendTransaction(txs, config)

      if (bridgeMaxFee !== undefined && fee + bridgeFee >= bridgeMaxFee) {
        throw new Error('Exceeded maximum fee cost for bridge operation.')
      }

      const { hash } = await this._account.sendTransaction(txs, config)

      return { hash, fee, bridgeFee, tokenFee }
    }

    const { fee } = await this._account.quoteSendTransaction(oftTx)

    if (this._config.bridgeMaxFee !== undefined && fee + bridgeFee >= this._config.bridgeMaxFee) {
      throw new Error('Exceeded maximum fee cost for bridge operation.')
    }

    const { hash } = await this._account.sendTransaction(oftTx)

    return { hash, fee, bridgeFee, tokenFee }
  }

  /**
   * Quotes the costs of a bridge operation.
   *
   * Standard (non erc-4337) accounts must approve the tokens to the usdt0 protocol via the account's `approve` method,
   * unless already approved, otherwise the quote fails. Erc-4337 accounts bundle the approval and the reset of the
   * allowance to zero after the bridge, so the quote covers both.
   *
   * @param {BridgeOptions} options - The bridge's options. Optionally pass 'oftContractAddress' to use a custom OFT contract address instead of the auto-resolved one, and/or 'dstEid' to
   *   override the destination endpoint id.
   * @param {Partial<EvmErc4337WalletPaymasterTokenConfig | EvmErc4337WalletSponsorshipPolicyConfig | EvmErc4337WalletNativeCoinsConfig>} [config] - If the protocol has been initialized with
   *   an erc-4337 wallet account, it can be used to override its configuration options.
   * @returns {Promise<Omit<Usdt0BridgeResult, 'hash'>>} The bridge's quotes.
   * @throws {Error} If the protocol has been initialized with an erc-4337 wallet account and the token cannot be bridged from it on the source chain.
   * @throws {Error} If the protocol has been initialized with an erc-4337 wallet account and the given 'oftContractAddress' does not bridge the token.
   */
  async quoteBridge (options, config) {
    if (!this._provider) {
      throw new Error('The wallet must be connected to a provider in order to quote bridge operations.')
    }

    const { oftTx, approveTx, resetTx, revokeTx, bridgeFee, tokenFee } = await this._getBridgeTransactions({ ...options, amount: BigInt(options.amount) })

    if (this._account instanceof WalletAccountReadOnlyEvmErc4337) {
      const txs = resetTx ? [resetTx, approveTx, oftTx, revokeTx] : [approveTx, oftTx, revokeTx]

      const { fee } = await this._account.quoteSendTransaction(txs, config)

      return { fee, bridgeFee, tokenFee }
    }

    const { fee } = await this._account.quoteSendTransaction(oftTx)

    return { fee, bridgeFee, tokenFee }
  }

  /**
   * Retrieves the chains supported by the protocol for bridge operations.
   *
   * Derived from the static config, in the canonical WDK swidge shape.
   *
   * @returns {Promise<SwidgeSupportedChain[]>} The supported chains.
   */
  async getSupportedChains () {
    return Object.entries(BLOCKCHAINS).map(([id, { name, type, nativeToken }]) => ({
      id,
      name,
      type,
      nativeToken
    }))
  }

  /**
   * Retrieves the tokens supported by the protocol for bridge operations.
   *
   * Derived from the static config; the on-chain token `address` is not resolved and is omitted.
   *
   * @param {SwidgeSupportedTokensOptions} [options] - Optional filters for chain- or token-scoped discovery.
   * @returns {Promise<SwidgeSupportedToken[]>} The supported tokens.
   */
  async getSupportedTokens (options) {
    const { fromChain, toChain, fromToken } = options ?? {}

    const scope = fromChain ?? toChain
    const scopeKey = scope !== undefined ? this._resolveChainKey(scope) : undefined

    if (scope !== undefined && !scopeKey) {
      return []
    }

    const tokenFilter = fromToken ? String(fromToken).toLowerCase() : undefined

    /** @type {SwidgeSupportedToken[]} */
    const tokens = []

    for (const [chainKey, chainConfig] of Object.entries(BLOCKCHAINS)) {
      if (scopeKey && chainKey !== scopeKey) {
        continue
      }

      for (const tokenConfig of Object.values(TOKENS)) {
        const isSupported = tokenConfig.contractKeys.some((key) => Boolean(chainConfig[key]))

        if (!isSupported) {
          continue
        }

        if (tokenFilter && tokenConfig.symbol.toLowerCase() !== tokenFilter) {
          continue
        }

        tokens.push({
          token: tokenConfig.symbol,
          chain: chainKey,
          symbol: tokenConfig.symbol,
          decimals: tokenConfig.decimals,
          name: tokenConfig.name
        })
      }
    }

    return tokens
  }

  /** @private */
  _resolveChainKey (chain) {
    const asString = String(chain).toLowerCase()

    if (Object.prototype.hasOwnProperty.call(BLOCKCHAINS, asString)) {
      return asString
    }

    for (const [key, entry] of Object.entries(BLOCKCHAINS)) {
      if (String(entry.chainId) === asString || String(entry.eid) === asString) {
        return key
      }
    }

    return undefined
  }

  /** @private */
  async _getChainId () {
    if (!this._chainId) {
      const network = await this._provider.getNetwork()

      this._chainId = Number(network.chainId)
    }

    return this._chainId
  }

  /** @private */
  async _getBridgeTransactions ({ targetChain, recipient, token, amount, oftContractAddress, dstEid }) {
    const address = await this._account.getAddress()

    let oftContract

    if (oftContractAddress) {
      oftContract = new Contract(oftContractAddress, OFT_ABI, this._provider)
    } else {
      oftContract = await this._getOftContract(targetChain, token)
    }

    if (!oftContract) {
      throw new Error(`Token '${token}' not supported on this chain.`)
    }

    const sendParam = this._buildOftSendParam(targetChain, recipient, amount, dstEid)

    if (this._account instanceof WalletAccountReadOnlyEvmErc4337) {
      if (oftContractAddress) {
        const oftToken = await oftContract.token()

        if (oftToken.toLowerCase() !== token.toLowerCase()) {
          throw new Error(`The OFT contract '${oftContractAddress}' does not bridge the token '${token}'.`)
        }
      }

      const transactionValueHelper = await this._getTransactionValueHelperContract(token)

      const { nativeFee, lzTokenFee } = await oftContract.quoteSend(sendParam, false)

      const totalBridgedAmount = await transactionValueHelper.quoteSend(sendParam, [nativeFee, lzTokenFee])

      if (totalBridgedAmount < amount) {
        throw new Error('The transaction value helper returned a total bridged amount lower than the amount to bridge.')
      }

      const tokenFee = totalBridgedAmount - amount

      const fee = { nativeFee, lzTokenFee: 0 }

      const erc20Contract = new Contract(token, ERC20_ABI, this._provider)

      const approveAmount = amount + tokenFee * APPROVE_FEE_TOLERANCE / 100n

      const approveTx = {
        to: token,
        value: 0,
        data: erc20Contract.interface.encodeFunctionData('approve', [transactionValueHelper.target, approveAmount])
      }

      const revokeTx = {
        to: token,
        value: 0,
        data: erc20Contract.interface.encodeFunctionData('approve', [transactionValueHelper.target, 0n])
      }

      let resetTx
      const { chainId } = await this._provider.getNetwork()
      if (chainId === 1n && token.toLowerCase() === USDT_MAINNET_ADDRESS.toLowerCase()) {
        const currentAllowance = await this._account.getAllowance(token, transactionValueHelper.target)
        if (currentAllowance > 0n && approveAmount > 0n) {
          resetTx = revokeTx
        }
      }

      const oftTx = {
        to: transactionValueHelper.target,
        value: 0,
        data: transactionValueHelper.interface.encodeFunctionData('send', [oftContract.target, sendParam, fee])
      }

      return { oftTx, approveTx, resetTx, revokeTx, bridgeFee: nativeFee, tokenFee }
    }

    const { nativeFee: bridgeFee } = await oftContract.quoteSend(sendParam, false)

    const fee = { nativeFee: bridgeFee, lzTokenFee: 0 }

    const oftTx = {
      to: oftContract.target,
      value: bridgeFee,
      data: oftContract.interface.encodeFunctionData('send', [sendParam, fee, address])
    }

    return { oftTx, bridgeFee, tokenFee: 0n }
  }

  /** @private */
  async _getOftContract (targetChain, token) {
    if (!BLOCKCHAINS[targetChain]) {
      throw new Error(`Target chain '${targetChain}' not supported.`)
    }

    const configuration = await this._getSourceChainConfiguration()

    if (!configuration) {
      throw new Error(`Source chain with id '${configuration.chainId}' not supported.`)
    }

    if (configuration.chainId === BLOCKCHAINS[targetChain].chainId) {
      throw new Error('The target chain cannot be equal to the source chain.')
    }

    for (const key of ['oftContract', 'legacyMeshContract', 'xautOftContract']) {
      if (key === 'oftContract' && ['solana', 'ton', 'tron'].includes(targetChain)) {
        continue
      }

      if (configuration[key]) {
        const contract = new Contract(configuration[key], OFT_ABI, this._provider)

        const contractToken = await contract.token()

        if (contractToken.toLowerCase() === token.toLowerCase()) {
          return contract
        }
      }
    }

    return null
  }

  /** @private */
  async _getSourceChainConfiguration () {
    const chainId = await this._getChainId()

    for (const blockchain of Object.values(BLOCKCHAINS)) {
      if (blockchain.chainId === chainId) {
        return blockchain
      }
    }

    return null
  }

  /** @private */
  _buildOftSendParam (targetChain, recipient, amount, dstEidOverride) {
    const options = Options.newOptions()

    let to

    if (targetChain === 'ton') {
      this._assertValidRecipient(validateTonAddress(recipient), targetChain)

      const address = Address.parse(recipient)

      if (address.workChain !== 0) {
        throw new Error(`Invalid recipient address for target chain '${targetChain}': UNSUPPORTED_WORKCHAIN.`)
      }

      to = '0x' + address.toRawString().split(':')[1]
    } else if (targetChain === 'tron') {
      this._assertValidRecipient(validateTronAddress(recipient), targetChain)

      const hex = TronWeb.address.toHex(recipient)

      if (/^410{40}$/i.test(hex)) {
        throw new Error(`Invalid recipient address for target chain '${targetChain}': ZERO_ADDRESS.`)
      }

      to = addressToBytes32('0x' + hex)
    } else if (targetChain === 'solana') {
      this._assertValidRecipient(validateSolanaAddress(recipient), targetChain)

      to = zeroPadValue(toBeHex(decodeBase58(recipient)), 32)
    } else {
      this._assertValidRecipient(validateEVMAddress(recipient), targetChain)

      to = addressToBytes32(recipient)
    }

    if (getBytes(to).every((byte) => byte === 0)) {
      throw new Error(`Invalid recipient address for target chain '${targetChain}': ZERO_ADDRESS.`)
    }

    return {
      dstEid: dstEidOverride ?? BLOCKCHAINS[targetChain].eid,
      to,
      amountLD: amount,
      minAmountLD: amount * FEE_TOLERANCE / 1_000n,
      extraOptions: options.toBytes(),
      composeMsg: getBytes('0x'),
      oftCmd: getBytes('0x')
    }
  }

  /** @private */
  _assertValidRecipient (result, targetChain) {
    if (!result.success) {
      throw new Error(`Invalid recipient address for target chain '${targetChain}': ${result.reason}.`)
    }
  }

  /** @private */
  async _getTransactionValueHelperContract (tokenAddress) {
    const configuration = await this._getSourceChainConfiguration()

    if (!configuration?.transactionValueHelper) {
      throw new Error(`Erc-4337 account abstraction not supported on chain with id ${configuration.chainId}.`)
    }

    const contract = new Contract(configuration.transactionValueHelper, TRANSACTION_VALUE_HELPER_ABI, this._provider)

    const helperToken = await contract.token()

    if (helperToken.toLowerCase() !== tokenAddress.toLowerCase()) {
      throw new Error(`Token '${tokenAddress}' cannot be bridged from erc-4337 accounts on chain with id ${configuration.chainId}.`)
    }

    return contract
  }
}
